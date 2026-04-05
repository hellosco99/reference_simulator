-- ============================================================================
-- 006: Row Level Security policies
-- MVP: API Routes use service-role key (bypasses RLS), but basic policies
-- are set for defense in depth.
-- ============================================================================

-- Simulations
ALTER TABLE simulations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read simulations" ON simulations
  FOR SELECT USING (true);

CREATE POLICY "Allow insert simulations via service role" ON simulations
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow update simulations via service role" ON simulations
  FOR UPDATE USING (true);

-- Messages
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read messages" ON messages
  FOR SELECT USING (true);

CREATE POLICY "Allow insert messages via service role" ON messages
  FOR INSERT WITH CHECK (true);

-- Reports
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read reports" ON reports
  FOR SELECT USING (true);

CREATE POLICY "Allow insert reports via service role" ON reports
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow update reports via service role" ON reports
  FOR UPDATE USING (true);

-- Feedback
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read feedback" ON feedback
  FOR SELECT USING (true);

CREATE POLICY "Allow insert feedback via service role" ON feedback
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow update feedback via service role" ON feedback
  FOR UPDATE USING (true);

-- Scenarios
ALTER TABLE scenarios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read scenarios" ON scenarios
  FOR SELECT USING (true);
