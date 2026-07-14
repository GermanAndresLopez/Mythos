-- Enable Realtime for research_jobs
ALTER PUBLICATION supabase_realtime ADD TABLE research_jobs;

-- Enable RLS on all tables
ALTER TABLE research_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE myths ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cultures ENABLE ROW LEVEL SECURITY;
ALTER TABLE sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE motifs ENABLE ROW LEVEL SECURITY;
ALTER TABLE account_motifs ENABLE ROW LEVEL SECURITY;
ALTER TABLE hypotheses ENABLE ROW LEVEL SECURITY;

-- Allow anonymous read on all tables
CREATE POLICY "Allow anonymous read" ON research_jobs FOR SELECT USING (true);
CREATE POLICY "Allow anonymous read" ON myths FOR SELECT USING (true);
CREATE POLICY "Allow anonymous read" ON accounts FOR SELECT USING (true);
CREATE POLICY "Allow anonymous read" ON cultures FOR SELECT USING (true);
CREATE POLICY "Allow anonymous read" ON sources FOR SELECT USING (true);
CREATE POLICY "Allow anonymous read" ON motifs FOR SELECT USING (true);
CREATE POLICY "Allow anonymous read" ON account_motifs FOR SELECT USING (true);
CREATE POLICY "Allow anonymous read" ON hypotheses FOR SELECT USING (true);
