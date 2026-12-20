-- ============================================================================
-- GrindMap 3.0 — Developer Universe Schema Extension
-- File: backend/supabase/migrations/0002_grindmap_3_universe.sql
-- Safe to run on existing GrindMap Supabase database (non-destructive).
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.developer_dna (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  technical_score INTEGER NOT NULL DEFAULT 0,
  problem_solving_score INTEGER NOT NULL DEFAULT 0,
  consistency_score INTEGER NOT NULL DEFAULT 0,
  learning_score INTEGER NOT NULL DEFAULT 0,
  project_score INTEGER NOT NULL DEFAULT 0,
  evidence JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_developer_dna_user_id ON public.developer_dna(user_id);

DROP TRIGGER IF EXISTS set_developer_dna_updated_at ON public.developer_dna;
CREATE TRIGGER set_developer_dna_updated_at
  BEFORE UPDATE ON public.developer_dna
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.developer_missions (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mission_key TEXT NOT NULL,
  title TEXT NOT NULL,
  skill_category TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'Medium',
  status TEXT NOT NULL DEFAULT 'available',
  reward_xp INTEGER NOT NULL DEFAULT 50,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_developer_missions_user_key UNIQUE (user_id, mission_key)
);

CREATE INDEX IF NOT EXISTS idx_developer_missions_user_id ON public.developer_missions(user_id);

DROP TRIGGER IF EXISTS set_developer_missions_updated_at ON public.developer_missions;
CREATE TRIGGER set_developer_missions_updated_at
  BEFORE UPDATE ON public.developer_missions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.growth_snapshots (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
  total_solved INTEGER NOT NULL DEFAULT 0,
  streak_count INTEGER NOT NULL DEFAULT 0,
  dna_average INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_growth_snapshots_user_date UNIQUE (user_id, snapshot_date)
);

CREATE INDEX IF NOT EXISTS idx_growth_snapshots_user_date
  ON public.growth_snapshots(user_id, snapshot_date DESC);

-- Enable RLS
ALTER TABLE public.developer_dna ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.developer_missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.growth_snapshots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own dna" ON public.developer_dna;
CREATE POLICY "Users can view own dna"
  ON public.developer_dna FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage own missions" ON public.developer_missions;
CREATE POLICY "Users can manage own missions"
  ON public.developer_missions FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own growth snapshots" ON public.growth_snapshots;
CREATE POLICY "Users can view own growth snapshots"
  ON public.growth_snapshots FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
