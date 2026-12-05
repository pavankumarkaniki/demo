CREATE TABLE IF NOT EXISTS activity_progress (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL,
  activity_id TEXT NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  response JSONB NOT NULL DEFAULT '{}'::jsonb,
  score NUMERIC(5,2),
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, module_id, activity_id)
);

CREATE INDEX IF NOT EXISTS activity_progress_user_updated_idx
  ON activity_progress(user_id, updated_at DESC);
