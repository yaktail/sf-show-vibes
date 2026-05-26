DROP POLICY IF EXISTS "scrape_runs are public" ON public.scrape_runs;
REVOKE SELECT ON public.scrape_runs FROM anon;
REVOKE SELECT ON public.scrape_runs FROM authenticated;