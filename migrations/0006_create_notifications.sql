CREATE TABLE notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  ticket_id INTEGER,
  maintenance_id INTEGER,
  title TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX notifications_created_at ON notifications (created_at);
CREATE INDEX notifications_ticket_type ON notifications (ticket_id, type);
CREATE INDEX notifications_maintenance_type ON notifications (maintenance_id, type);
