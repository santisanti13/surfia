CREATE TABLE public.traffic_attribution (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  visit_id TEXT NOT NULL UNIQUE,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,
  referrer TEXT,
  landing_path TEXT,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_traffic_attribution_created_at ON public.traffic_attribution (created_at DESC);
CREATE INDEX idx_traffic_attribution_source ON public.traffic_attribution (utm_source);

GRANT INSERT ON public.traffic_attribution TO anon;
GRANT INSERT, UPDATE, SELECT ON public.traffic_attribution TO authenticated;
GRANT ALL ON public.traffic_attribution TO service_role;

ALTER TABLE public.traffic_attribution ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can record a visit"
  ON public.traffic_attribution FOR INSERT
  TO anon, authenticated
  WITH CHECK (user_id IS NULL OR user_id = auth.uid());

CREATE POLICY "Users can attach their own visit"
  ON public.traffic_attribution FOR UPDATE
  TO authenticated
  USING (user_id IS NULL OR user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can read attribution"
  ON public.traffic_attribution FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));