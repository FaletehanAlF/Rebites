ALTER TABLE public.products ALTER COLUMN rating SET DEFAULT 0;
UPDATE public.products p
SET rating = 0
WHERE NOT EXISTS (
    SELECT 1
    FROM public.reviews r
    WHERE r.product_id = p.id
      AND r.kind = 'product'
);
CREATE OR REPLACE FUNCTION public.sync_product_rating()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target_ids uuid[];
BEGIN
  IF TG_OP = 'INSERT' THEN
    target_ids := ARRAY[NEW.product_id];
  ELSIF TG_OP = 'DELETE' THEN
    target_ids := ARRAY[OLD.product_id];
  ELSE
    target_ids := ARRAY[NEW.product_id, OLD.product_id];
  END IF;
  UPDATE public.products p
  SET rating = COALESCE((
    SELECT round(avg(r.rating)::numeric, 1)
    FROM public.reviews r
    WHERE r.product_id = p.id
      AND r.kind = 'product'
  ), 0)
  WHERE p.id = ANY(target_ids)
    AND p.id IS NOT NULL;
  RETURN NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.sync_product_rating() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_reviews_sync_product_rating ON public.reviews;
CREATE TRIGGER trg_reviews_sync_product_rating
AFTER INSERT OR UPDATE OR DELETE ON public.reviews
FOR EACH ROW EXECUTE FUNCTION public.sync_product_rating();
