CREATE TABLE equipment (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asset_code TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL,
  brand TEXT NOT NULL DEFAULT '',
  model TEXT NOT NULL DEFAULT '',
  serial TEXT NOT NULL DEFAULT '',
  os TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  department TEXT NOT NULL DEFAULT '',
  assigned_user TEXT NOT NULL DEFAULT '',
  purchase_date TEXT NOT NULL DEFAULT '',
  warranty_until TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Activo',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX equipment_status ON equipment(status);
CREATE INDEX equipment_type ON equipment(type);
CREATE INDEX equipment_asset_code ON equipment(asset_code);
ALTER TABLE users ADD COLUMN specialty TEXT NOT NULL DEFAULT '';
