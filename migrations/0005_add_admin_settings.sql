CREATE TABLE app_settings (
  id INTEGER PRIMARY KEY,
  company_name TEXT NOT NULL DEFAULT 'Mesa de Ayuda TI',
  nit TEXT NOT NULL DEFAULT '',
  slogan TEXT NOT NULL DEFAULT 'Soporte rápido, con registro de cada paso.',
  city TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  primary_color TEXT NOT NULL DEFAULT '#1638D6',
  logo_key TEXT NOT NULL DEFAULT '',
  hours_start TEXT NOT NULL DEFAULT '08:00',
  hours_end TEXT NOT NULL DEFAULT '18:00',
  work_days TEXT NOT NULL DEFAULT 'Lunes a viernes',
  active_categories TEXT NOT NULL DEFAULT '["Hardware","Software","Red","Accesos","Impresoras","Correo","Otro"]',
  sla_alta INTEGER NOT NULL DEFAULT 8,
  sla_media INTEGER NOT NULL DEFAULT 24,
  sla_baja INTEGER NOT NULL DEFAULT 48,
  welcome_message TEXT NOT NULL DEFAULT 'Cuéntanos qué está fallando y el equipo lo tomará con registro completo.',
  closing_message TEXT NOT NULL DEFAULT 'Gracias por confirmar la solución. Tu calificación ayuda a mejorar el servicio.',
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
INSERT INTO app_settings (id) VALUES (1);
CREATE TABLE logo_uploads (
  operation_id TEXT PRIMARY KEY,
  logo_key TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
ALTER TABLE users ADD COLUMN access_role TEXT NOT NULL DEFAULT 'Solicitante';
ALTER TABLE users ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1;
CREATE INDEX users_access_role ON users(access_role);
CREATE INDEX users_is_active ON users(is_active);
