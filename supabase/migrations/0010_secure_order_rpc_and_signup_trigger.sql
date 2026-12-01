
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
-- Ensure only the original protected trigger creates a profile on signup.
CREATE OR REPLACE FUNCTION private.handle_new_cark_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
 INSERT INTO public.profiles (id, full_name, phone, role, email)
 VALUES (NEW.id, NULLIF(NEW.raw_user_meta_data->>'full_name',''), NULLIF(NEW.phone,''), 'customer', NEW.email)
 ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;
 RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_secure_order(
 p_user_id uuid, p_items jsonb, p_shipping_address jsonb,
 p_payment_method public.payment_method_enum,
 p_payment_reference text DEFAULT NULL, p_coupon_code text DEFAULT NULL
)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
 v_order_id uuid; v_order_number text; v_subtotal numeric(12,2):=0;
 v_discount numeric(12,2):=0; v_shipping numeric(12,2):=0; v_total numeric(12,2):=0;
 v_gov text; v_shipping_rates jsonb; v_coupon record; v_item jsonb; v_product record; v_qty integer;
BEGIN
 IF auth.uid() IS NULL OR auth.uid() <> p_user_id THEN RAISE EXCEPTION 'Unauthorized order creation' USING ERRCODE='42501'; END IF;
 IF p_items IS NULL OR jsonb_typeof(p_items)<>'array' OR jsonb_array_length(p_items)=0 THEN RAISE EXCEPTION 'Cart is empty'; END IF;
 IF jsonb_typeof(p_shipping_address)<>'object' THEN RAISE EXCEPTION 'Shipping address is required'; END IF;
 FOR v_item IN SELECT value FROM jsonb_array_elements(p_items) LOOP
  v_qty:=(v_item->>'quantity')::integer;
  IF v_qty IS NULL OR v_qty<=0 OR v_qty>100 THEN RAISE EXCEPTION 'Invalid item quantity'; END IF;
  SELECT * INTO v_product FROM public.products WHERE id=(v_item->>'product_id')::uuid AND is_published=true FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Product not found or unpublished'; END IF;
  IF v_product.stock_qty<v_qty THEN RAISE EXCEPTION 'Insufficient stock for %',v_product.name_ar; END IF;
  v_subtotal:=v_subtotal+(v_product.price_egp*v_qty);
 END LOOP;
 IF p_coupon_code IS NOT NULL AND length(trim(p_coupon_code))>0 THEN
  SELECT * INTO v_coupon FROM public.coupons WHERE upper(code)=upper(trim(p_coupon_code)) AND is_active=true
   AND (expires_at IS NULL OR expires_at>pg_catalog.now())
   AND (max_uses IS NULL OR used_count<max_uses) FOR UPDATE;
  IF FOUND AND v_subtotal>=v_coupon.min_order_egp THEN
   v_discount:=pg_catalog.round((v_subtotal*v_coupon.discount_percent/100.0)::numeric,2);
   UPDATE public.coupons SET used_count=used_count+1 WHERE id=v_coupon.id;
  END IF;
 END IF;
 SELECT shipping_rates INTO v_shipping_rates FROM public.site_settings WHERE id=1;
 v_gov:=pg_catalog.coalesce(p_shipping_address->>'governorate','أخرى');
 v_shipping:=pg_catalog.coalesce((v_shipping_rates->>v_gov)::numeric,(v_shipping_rates->>'أخرى')::numeric,80);
 v_total:=pg_catalog.greatest(0,v_subtotal-v_discount+v_shipping);
 v_order_number:='CRK-'||pg_catalog.to_char(pg_catalog.now(),'YYYYMMDD')||'-'||pg_catalog.substr(gen_random_uuid()::text,1,6);
 INSERT INTO public.orders(order_number,user_id,status,payment_method,payment_reference,subtotal_egp,discount_egp,shipping_egp,total_egp,coupon_code,shipping_address)
 VALUES(v_order_number,p_user_id,'new',p_payment_method,p_payment_reference,v_subtotal,v_discount,v_shipping,v_total,p_coupon_code,p_shipping_address)
 RETURNING id INTO v_order_id;
 FOR v_item IN SELECT value FROM jsonb_array_elements(p_items) LOOP
  v_qty:=(v_item->>'quantity')::integer;
  SELECT * INTO v_product FROM public.products WHERE id=(v_item->>'product_id')::uuid;
  INSERT INTO public.order_items(order_id,product_id,product_name_ar,product_name_en,part_number,unit_price_egp,quantity,line_total_egp)
  VALUES(v_order_id,v_product.id,v_product.name_ar,v_product.name_en,v_product.part_number,v_product.price_egp,v_qty,v_product.price_egp*v_qty);
  UPDATE public.products SET stock_qty=stock_qty-v_qty WHERE id=v_product.id;
  INSERT INTO public.inventory_transactions(product_id,change_qty,previous_qty,new_qty,reason,reference_id,performed_by)
  VALUES(v_product.id,-v_qty,v_product.stock_qty,v_product.stock_qty-v_qty,'order_placed',v_order_id,p_user_id);
 END LOOP;
 DELETE FROM public.cart_items WHERE user_id=p_user_id;
 INSERT INTO public.notifications(user_id,title_ar,title_en,body_ar,body_en,link_url)
 VALUES(p_user_id,'تم استلام طلبك بنجاح','Order Received','تم تسجيل طلبك رقم '||v_order_number||' وجاري مراجعته.','Your order '||v_order_number||' has been placed.','/orders.html');
 RETURN v_order_id;
END;
$$;
REVOKE ALL ON FUNCTION public.create_secure_order(uuid,jsonb,jsonb,public.payment_method_enum,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.create_secure_order(uuid,jsonb,jsonb,public.payment_method_enum,text,text) TO authenticated;
