-- ============================================================================
-- 002: Create simulations table + indexes
-- ============================================================================

CREATE TABLE IF NOT EXISTS simulations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dashboard_id UUID NOT NULL,
  candidate_token UUID UNIQUE NOT NULL DEFAULT gen_random_uuid(),
  report_token UUID UNIQUE NOT NULL DEFAULT gen_random_uuid(),
  candidate_name VARCHAR(100) NOT NULL,
  position VARCHAR(200) NOT NULL,
  memo TEXT,
  scenario_id VARCHAR(50) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'active', 'completed')),
  current_stage SMALLINT
    CHECK (current_stage IS NULL OR current_stage BETWEEN 1 AND 3),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_simulations_dashboard_id
  ON simulations(dashboard_id);
CREATE INDEX IF NOT EXISTS idx_simulations_candidate_token
  ON simulations(candidate_token);
CREATE INDEX IF NOT EXISTS idx_simulations_report_token
  ON simulations(report_token);
CREATE INDEX IF NOT EXISTS idx_simulations_status
  ON simulations(status);
CREATE INDEX IF NOT EXISTS idx_simulations_dashboard_status
  ON simulations(dashboard_id, status);

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER simulations_updated_at
  BEFORE UPDATE ON simulations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
