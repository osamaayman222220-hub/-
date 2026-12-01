CREATE OR REPLACE FUNCTION public.enforce_storefront_booking() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE authoritative_price numeric(12,2);
BEGIN IF auth.uid() IS NULL OR NEW.user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Booking must belong to the signed-in customer' USING ERRCODE='42501'; END IF;
SELECT price_egp INTO authoritative_price FROM public.services WHERE id=NEW.service_id AND is_active=true;
IF NOT FOUND THEN RAISE EXCEPTION 'Service is unavailable'; END IF; NEW.price_egp:=authoritative_price; RETURN NEW; END; $$;
REVOKE ALL ON FUNCTION public.enforce_storefront_booking() FROM PUBLIC,anon,authenticated;
DROP TRIGGER IF EXISTS trg_enforce_storefront_booking ON public.service_bookings;
CREATE TRIGGER trg_enforce_storefront_booking BEFORE INSERT ON public.service_bookings FOR EACH ROW EXECUTE FUNCTION public.enforce_storefront_booking();
DROP POLICY IF EXISTS "Storefront verified customers add reviews" ON public.reviews;
CREATE POLICY "Storefront verified customers add reviews" ON public.reviews FOR INSERT TO authenticated WITH CHECK(user_id=(select auth.uid()) AND EXISTS(SELECT 1 FROM public.orders o JOIN public.order_items oi ON oi.order_id=o.id WHERE o.id=reviews.order_id AND o.user_id=(select auth.uid()) AND o.status='delivered' AND oi.product_id=reviews.product_id));
