CREATE TABLE public.push_devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  token text NOT NULL UNIQUE CHECK (char_length(token) BETWEEN 50 AND 4096),
  platform text NOT NULL DEFAULT 'web' CHECK (platform = 'web'),
  device_label text CHECK (device_label IS NULL OR char_length(device_label) <= 80),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.push_devices FROM PUBLIC, anon, authenticated;
GRANT SELECT, DELETE ON public.push_devices TO authenticated;
GRANT ALL ON public.push_devices TO service_role;
ALTER TABLE public.push_devices ENABLE ROW LEVEL SECURITY;
CREATE INDEX push_devices_user_id_idx ON public.push_devices (user_id);
CREATE POLICY "Users can view their own push devices"
ON public.push_devices FOR SELECT TO authenticated
USING (user_id IS NOT NULL AND user_id = (select auth.uid()));
CREATE POLICY "Users can remove their own push devices"
ON public.push_devices FOR DELETE TO authenticated
USING (user_id IS NOT NULL AND user_id = (select auth.uid()));

CREATE TABLE public.push_alert_states (
  alert_id uuid PRIMARY KEY REFERENCES public.user_alerts(id) ON DELETE CASCADE,
  last_sent_at timestamptz
);
REVOKE ALL ON public.push_alert_states FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.push_alert_states TO service_role;
ALTER TABLE public.push_alert_states ENABLE ROW LEVEL SECURITY;