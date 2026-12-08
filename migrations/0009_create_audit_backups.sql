CREATE TABLE audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  actor TEXT NOT NULL DEFAULT 'Usuario',
  module TEXT NOT NULL,
  action_type TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  entity_id INTEGER,
  entity_label TEXT NOT NULL DEFAULT ''
);
CREATE INDEX audit_log_created_at ON audit_log(created_at);
CREATE INDEX audit_log_module ON audit_log(module);
CREATE INDEX audit_log_action_type ON audit_log(action_type);
CREATE INDEX audit_log_actor ON audit_log(actor);

CREATE TABLE backups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  actor TEXT NOT NULL DEFAULT 'Usuario',
  size_bytes INTEGER NOT NULL DEFAULT 0,
  ticket_count INTEGER NOT NULL DEFAULT 0,
  user_count INTEGER NOT NULL DEFAULT 0,
  equipment_count INTEGER NOT NULL DEFAULT 0,
  maintenance_count INTEGER NOT NULL DEFAULT 0,
  survey_count INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX backups_created_at ON backups(created_at);
