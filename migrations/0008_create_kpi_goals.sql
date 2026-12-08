CREATE TABLE kpi_goals (
  month TEXT PRIMARY KEY,
  resolved_target INTEGER NOT NULL,
  sla_target REAL NOT NULL,
  satisfaction_target REAL NOT NULL,
  resolution_target_hours REAL NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
