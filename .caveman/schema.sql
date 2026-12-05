-- Caveman Durable Store Schema for Tracer Bullet Execution
CREATE TABLE IF NOT EXISTS tracer_bullet_journal (
  tb_id TEXT PRIMARY KEY,
  ticket_slug TEXT NOT NULL,
  cycle_slug TEXT NOT NULL,
  tb_slug TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PENDING', 'RUNNING', 'VERIFIED', 'FAILED')),
  iterations_count INTEGER DEFAULT 0,
  duration_ms INTEGER DEFAULT 0,
  commit_hash TEXT,
  command TEXT,
  receipt_json TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tb_ticket ON tracer_bullet_journal (ticket_slug);
CREATE INDEX IF NOT EXISTS idx_tb_status ON tracer_bullet_journal (status);
