-- ============================================================================
-- 003: Create messages table + indexes
-- ============================================================================

CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  simulation_id UUID NOT NULL
    REFERENCES simulations(id) ON DELETE CASCADE,
  sender_type VARCHAR(20) NOT NULL
    CHECK (sender_type IN ('candidate', 'ai', 'system')),
  sender_id VARCHAR(20),
  sender_name VARCHAR(50),
  content TEXT NOT NULL,
  stage SMALLINT NOT NULL
    CHECK (stage BETWEEN 1 AND 3),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_messages_simulation_id
  ON messages(simulation_id);
CREATE INDEX IF NOT EXISTS idx_messages_simulation_stage
  ON messages(simulation_id, stage);
CREATE INDEX IF NOT EXISTS idx_messages_created_at
  ON messages(simulation_id, created_at);
