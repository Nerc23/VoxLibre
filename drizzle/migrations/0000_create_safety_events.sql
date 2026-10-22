CREATE TABLE public.safety_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  feature TEXT NOT NULL DEFAULT 'ai_chat',
  risk_type TEXT NOT NULL,
  detection_source TEXT NOT NULL,
  message_excerpt TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.safety_events TO authenticated;
GRANT ALL ON public.safety_events TO service_role;

ALTER TABLE public.safety_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own safety events"
  ON public.safety_events
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

COMMENT ON TABLE public.safety_events IS 'POPIA-aligned audit trail of flagged crisis-safety events. Rows are inserted only by edge functions via service_role; users can view their own records.';