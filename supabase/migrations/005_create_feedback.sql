-- ============================================================================
-- 005: Create feedback table
-- ============================================================================

CREATE TABLE IF NOT EXISTS feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  simulation_id UUID NOT NULL
    REFERENCES simulations(id) ON DELETE CASCADE,
  emotion VARCHAR(20)
    CHECK (emotion IS NULL OR emotion IN ('good', 'neutral', 'bad')),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_feedback_simulation_id
  ON feedback(simulation_id);
