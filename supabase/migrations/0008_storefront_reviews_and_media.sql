CREATE TABLE IF NOT EXISTS public.reviews (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE, user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE, rating integer NOT NULL CHECK(rating BETWEEN 1 AND 5), comment text NOT NULL, images text[] NOT NULL DEFAULT '{}', admin_reply text, is_approved boolean NOT NULL DEFAULT true, is_reported boolean NOT NULL DEFAULT false, report_reason text, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(product_id,user_id));
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Storefront public read approved reviews" ON public.reviews FOR SELECT TO anon,authenticated USING(is_approved=true OR user_id=(select auth.uid()) OR public.is_admin((select auth.uid())));
CREATE POLICY "Storefront verified customers add reviews" ON public.reviews FOR INSERT TO authenticated WITH CHECK(user_id=(select auth.uid()) AND EXISTS(SELECT 1 FROM public.orders o JOIN public.order_items oi ON oi.order_id=o.id WHERE o.id=reviews.order_id AND o.user_id=(select auth.uid()) AND o.status='delivered' AND oi.product_id=reviews.product_id));
CREATE POLICY "Storefront customers report reviews" ON public.reviews FOR UPDATE TO authenticated USING(user_id=(select auth.uid()) OR public.is_admin((select auth.uid()))) WITH CHECK(user_id=(select auth.uid()) OR public.is_admin((select auth.uid())));
CREATE INDEX IF NOT EXISTS idx_reviews_product_storefront ON public.reviews(product_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_user_storefront ON public.reviews(user_id);
CREATE OR REPLACE FUNCTION public.recalc_product_rating() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE target_product uuid;
BEGIN target_product:=COALESCE(NEW.product_id,OLD.product_id); UPDATE public.products SET rating_avg=COALESCE((SELECT ROUND(AVG(rating)::numeric,2) FROM public.reviews WHERE product_id=target_product AND is_approved=true),0),rating_count=(SELECT COUNT(*) FROM public.reviews WHERE product_id=target_product AND is_approved=true) WHERE id=target_product; RETURN NULL; END; $$;
DROP TRIGGER IF EXISTS trg_recalc_rating_storefront ON public.reviews;
CREATE TRIGGER trg_recalc_rating_storefront AFTER INSERT OR UPDATE OR DELETE ON public.reviews FOR EACH ROW EXECUTE FUNCTION public.recalc_product_rating();
DROP POLICY IF EXISTS "CARAK public read storefront media" ON storage.objects;
CREATE POLICY "CARAK public read storefront media" ON storage.objects FOR SELECT TO anon,authenticated USING(bucket_id IN ('product-images','banners','service-images','review-images'));
