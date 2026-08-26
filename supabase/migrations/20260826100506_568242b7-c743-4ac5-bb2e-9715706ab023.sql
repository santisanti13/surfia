-- 1. Restrict spot_checkins visibility to the owner; expose a masked RPC for the live list
DROP POLICY IF EXISTS "Authenticated users can view active checkins" ON public.spot_checkins;

CREATE POLICY "Users can view their own checkins"
ON public.spot_checkins
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.get_active_spot_checkins(_spot_id uuid)
RETURNS TABLE (
  id uuid,
  is_me boolean,
  display_name text,
  avatar_url text,
  note text,
  created_at timestamptz,
  expires_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    c.id,
    (c.user_id = auth.uid()) AS is_me,
    p.display_name,
    p.avatar_url,
    c.note,
    c.created_at,
    c.expires_at
  FROM public.spot_checkins c
  LEFT JOIN public.profiles p ON p.user_id = c.user_id
  WHERE c.spot_id = _spot_id
    AND c.expires_at > now()
    AND auth.uid() IS NOT NULL
  ORDER BY c.created_at DESC
  LIMIT 50;
$$;

REVOKE ALL ON FUNCTION public.get_active_spot_checkins(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_active_spot_checkins(uuid) TO authenticated;

-- 2. Harden has_role: only self-checks (or admins) are allowed, and no anon access
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = _user_id
      AND ur.role = _role
      AND (
        _user_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.user_roles me
          WHERE me.user_id = auth.uid() AND me.role = 'admin'
        )
      )
  )
$$;

REVOKE ALL ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;

-- 3. Lock down the trigger helper function
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;