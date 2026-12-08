CREATE TABLE assets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asset_code TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL,
  brand TEXT NOT NULL DEFAULT '',
  model TEXT NOT NULL DEFAULT '',
  serial TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Activo',
  location TEXT NOT NULL DEFAULT '',
  responsible TEXT NOT NULL DEFAULT '',
  department TEXT NOT NULL DEFAULT '',
  purchase_value REAL NOT NULL DEFAULT 0,
  purchase_date TEXT NOT NULL DEFAULT '',
  useful_life_years INTEGER NOT NULL DEFAULT 5,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX assets_status ON assets(status);
CREATE INDEX assets_department ON assets(department);

CREATE TABLE asset_disposals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asset_id INTEGER NOT NULL REFERENCES assets(id),
  asset_code TEXT NOT NULL DEFAULT '',
  reason TEXT NOT NULL DEFAULT '',
  disposal_date TEXT NOT NULL DEFAULT '',
  authorized_by TEXT NOT NULL DEFAULT '',
  minute_number TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX disposals_asset ON asset_disposals(asset_id);

CREATE TABLE assignments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asset_id INTEGER NOT NULL REFERENCES assets(id),
  asset_code TEXT NOT NULL DEFAULT '',
  delivered_to TEXT NOT NULL DEFAULT '',
  delivered_by TEXT NOT NULL DEFAULT '',
  delivered_date TEXT NOT NULL DEFAULT '',
  return_date TEXT NOT NULL DEFAULT '',
  condition_on_delivery TEXT NOT NULL DEFAULT '',
  condition_on_return TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Entregado',
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX assignments_asset ON assignments(asset_id);

CREATE TABLE minutes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  number TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL DEFAULT '',
  date TEXT NOT NULL DEFAULT '',
  participants TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Pendiente',
  related_code TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX minutes_type ON minutes(type);

CREATE TABLE audits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  scope TEXT NOT NULL DEFAULT '',
  auditor TEXT NOT NULL DEFAULT '',
  start_date TEXT NOT NULL DEFAULT '',
  end_date TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Programada',
  rating TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE findings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  audit_id INTEGER NOT NULL REFERENCES audits(id),
  severity TEXT NOT NULL DEFAULT 'Media',
  category TEXT NOT NULL DEFAULT '',
  evidence TEXT NOT NULL DEFAULT '',
  root_cause TEXT NOT NULL DEFAULT '',
  corrective_action TEXT NOT NULL DEFAULT '',
  responsible TEXT NOT NULL DEFAULT '',
  due_date TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Abierto',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX findings_audit ON findings(audit_id);
CREATE INDEX findings_severity ON findings(severity);

INSERT INTO assets (id, asset_code, type, brand, model, serial, status, location, responsible, department, purchase_value, purchase_date, useful_life_years) VALUES
(1, 'AST-001', 'Portátil', 'HP', 'ProBook 440', 'SN-AST-001', 'Activo', 'Planta 1, oficina 101', 'Ana María Torres', 'Sistemas', 4200000, '2024-03-10', 4),
(2, 'AST-002', 'Portátil', 'Lenovo', 'ThinkPad T14', 'SN-AST-002', 'Activo', 'Planta 1, oficina 102', 'Carlos Méndez', 'Sistemas', 4800000, '2024-04-12', 4),
(3, 'AST-003', 'Portátil', 'Dell', 'Latitude 5540', 'SN-AST-003', 'Activo', 'Planta 1, oficina 103', 'Laura Quintero', 'Sistemas', 5100000, '2024-05-08', 4),
(4, 'AST-004', 'PC Escritorio', 'HP', 'ProDesk 400', 'SN-AST-004', 'Activo', 'Planta 1, oficina 104', 'Diego Ramírez', 'Sistemas', 3200000, '2023-11-20', 5),
(5, 'AST-005', 'PC Escritorio', 'Lenovo', 'ThinkCentre M70', 'SN-AST-005', 'Activo', 'Planta 2, oficina 201', 'Sofía Herrera', 'Sistemas', 3100000, '2023-10-15', 5),
(6, 'AST-006', 'PC Escritorio', 'Dell', 'OptiPlex 7010', 'SN-AST-006', 'Activo', 'Planta 2, oficina 202', 'Andrés Salazar', 'Sistemas', 3400000, '2024-01-18', 5),
(7, 'AST-007', 'Portátil', 'HP', 'EliteBook 840', 'SN-AST-007', 'Activo', 'Planta 1, oficina 110', 'María Gómez', 'Contabilidad', 5600000, '2024-02-22', 4),
(8, 'AST-008', 'Portátil', 'Lenovo', 'IdeaPad Slim 3', 'SN-AST-008', 'Activo', 'Planta 1, oficina 111', 'Juan Pérez', 'Ventas', 2900000, '2024-06-05', 4),
(9, 'AST-009', 'PC Escritorio', 'Dell', 'OptiPlex 3090', 'SN-AST-009', 'Activo', 'Planta 1, oficina 112', 'Camila Rojas', 'Recursos Humanos', 2800000, '2023-09-14', 5),
(10, 'AST-010', 'Portátil', 'HP', 'ProBook 450', 'SN-AST-010', 'Activo', 'Planta 2, oficina 210', 'Pedro López', 'Operaciones', 4300000, '2024-03-28', 4),
(11, 'AST-011', 'Portátil', 'Dell', 'XPS 13', 'SN-AST-011', 'Activo', 'Planta 1, oficina 120', 'Lucía Martínez', 'Gerencia', 6200000, '2024-07-11', 4),
(12, 'AST-012', 'PC Escritorio', 'Lenovo', 'ThinkCentre M90', 'SN-AST-012', 'En Reparación', 'Planta 2, oficina 211', 'Fernando Castro', 'Call Center', 3000000, '2023-12-02', 5),
(13, 'AST-013', 'Monitor', 'HP', 'E24 G5', 'SN-AST-013', 'Activo', 'Planta 1, oficina 101', '', 'Sistemas', 950000, '2024-03-10', 5),
(14, 'AST-014', 'Monitor', 'Dell', 'P2422H', 'SN-AST-014', 'Disponible', 'Bodega TI', '', 'Sistemas', 980000, '2024-03-28', 5),
(15, 'AST-015', 'Impresora', 'Epson', 'EcoTank L3250', 'SN-AST-015', 'Activo', 'Planta 1, recepción', '', 'Recursos Humanos', 1150000, '2023-08-19', 5),
(16, 'AST-016', 'Impresora', 'HP', 'LaserJet Pro M404', 'SN-AST-016', 'En Reparación', 'Planta 2, oficina 210', '', 'Operaciones', 1850000, '2023-08-19', 5),
(17, 'AST-017', 'Teléfono IP', 'Poly', 'VVX 250', 'SN-AST-017', 'Activo', 'Planta 1, oficina 111', 'Juan Pérez', 'Ventas', 620000, '2024-01-10', 5),
(18, 'AST-018', 'Teléfono IP', 'Poly', 'VVX 150', 'SN-AST-018', 'Activo', 'Planta 2, oficina 211', 'Fernando Castro', 'Call Center', 540000, '2024-01-10', 5),
(19, 'AST-019', 'Servidor', 'Dell', 'PowerEdge T350', 'SN-AST-019', 'Activo', 'Cuarto de servidores', '', 'Sistemas', 18500000, '2023-05-30', 6),
(20, 'AST-020', 'Switch', 'Aruba', '1930', 'SN-AST-020', 'Activo', 'Cuarto de servidores', '', 'Sistemas', 2400000, '2023-05-30', 6),
(21, 'AST-021', 'Proyector', 'Epson', 'PowerLite X49', 'SN-AST-021', 'Activo', 'Sala de juntas 1', '', 'Gerencia', 2100000, '2023-06-14', 5),
(22, 'AST-022', 'Tablet', 'Samsung', 'Galaxy Tab A9', 'SN-AST-022', 'Activo', 'Planta 2, oficina 212', 'Pedro López', 'Operaciones', 1350000, '2024-08-02', 3),
(23, 'AST-023', 'Portátil', 'HP', 'ProBook 450', 'SN-AST-023', 'Disponible', 'Bodega TI', '', 'Sistemas', 4300000, '2024-03-28', 4),
(24, 'AST-024', 'PC Escritorio', 'Dell', 'OptiPlex 7010', 'SN-AST-024', 'Activo', 'Planta 1, oficina 113', '', 'Logística', 3400000, '2024-01-18', 5),
(25, 'AST-025', 'Impresora', 'HP', 'LaserJet Pro M404', 'SN-AST-025', 'Activo', 'Planta 1, oficina 113', '', 'Logística', 1850000, '2024-02-05', 5),
(26, 'AST-026', 'Monitor', 'Lenovo', 'ThinkVision E24', 'SN-AST-026', 'Activo', 'Planta 2, oficina 211', 'Fernando Castro', 'Call Center', 890000, '2024-02-05', 5),
(27, 'AST-027', 'Router', 'MikroTik', 'hAP ax3', 'SN-AST-027', 'Activo', 'Cuarto de servidores', '', 'Sistemas', 780000, '2024-09-10', 5),
(28, 'AST-028', 'Portátil', 'Lenovo', 'ThinkPad E14', 'SN-AST-028', 'Activo', 'Planta 1, oficina 114', '', 'Ventas', 3900000, '2024-09-10', 4),
(29, 'AST-029', 'PC Escritorio', 'HP', 'ProDesk 400', 'SN-AST-029', 'Dado de Baja', 'Bodega TI', '', 'Sistemas', 2900000, '2021-04-12', 5),
(30, 'AST-030', 'Impresora', 'Epson', 'EcoTank L3150', 'SN-AST-030', 'Dado de Baja', 'Bodega TI', '', 'Recursos Humanos', 980000, '2021-02-18', 5);

INSERT INTO asset_disposals (id, asset_id, asset_code, reason, disposal_date, authorized_by, minute_number, notes) VALUES
(1, 29, 'AST-029', 'Obsolescencia', '2026-01-15', 'Lucía Martínez', 'ACT-BAJ-2026-001', 'Equipo fuera de soporte, disco retirado y destruido según procedimiento.'),
(2, 30, 'AST-030', 'Daño irreparable', '2026-02-03', 'Lucía Martínez', 'ACT-BAJ-2026-002', 'Falla de tarjeta principal, reparación no viable por costo.'),
(3, 16, 'AST-016', 'Daño irreparable', '2026-02-20', 'Lucía Martínez', 'ACT-BAJ-2026-003', 'Pendiente de concepto técnico final antes de dar de baja definitiva.');

INSERT INTO assignments (id, asset_id, asset_code, delivered_to, delivered_by, delivered_date, return_date, condition_on_delivery, condition_on_return, status, notes) VALUES
(1, 1, 'AST-001', 'Ana María Torres', 'Andrés Salazar', '2024-03-11', '', 'Bueno', '', 'Entregado', 'Entrega con cargador original y maletín.'),
(2, 7, 'AST-007', 'María Gómez', 'Andrés Salazar', '2024-02-23', '', 'Bueno', '', 'Entregado', 'Entrega con cargador original.'),
(3, 8, 'AST-008', 'Juan Pérez', 'Andrés Salazar', '2024-06-06', '', 'Bueno', '', 'Entregado', 'Entrega con cargador y mouse.'),
(4, 10, 'AST-010', 'Pedro López', 'Andrés Salazar', '2024-03-29', '', 'Bueno', '', 'Entregado', 'Entrega para trabajo en planta 2.'),
(5, 11, 'AST-011', 'Lucía Martínez', 'Andrés Salazar', '2024-07-12', '', 'Bueno', '', 'Entregado', 'Entrega con cargador tipo C.'),
(6, 2, 'AST-002', 'Carlos Méndez', 'Andrés Salazar', '2024-04-13', '', 'Bueno', '', 'Entregado', 'Entrega con docking.'),
(7, 23, 'AST-023', 'Bodega TI', 'Andrés Salazar', '2024-03-29', '2024-11-20', 'Bueno', 'Bueno', 'Devuelto', 'Devuelto a bodega al terminar proyecto temporal.'),
(8, 22, 'AST-022', 'Pedro López', 'Andrés Salazar', '2024-08-03', '', 'Bueno', '', 'Entregado', 'Entrega con funda y cargador.');

INSERT INTO minutes (id, number, type, title, date, participants, content, status, related_code) VALUES
(1, 'ACT-ENT-2026-001', 'Entrega de equipo', 'Acta de entrega de portátil AST-007', '2024-02-23', 'Andrés Salazar; María Gómez', 'Se entrega el portátil HP EliteBook 840, serial SN-AST-007, con cargador original, en buen estado. La persona que recibe se compromete a cuidar el equipo y reportar cualquier falla.', 'Firmada', 'AST-007'),
(2, 'ACT-ENT-2026-002', 'Entrega de equipo', 'Acta de entrega de portátil AST-010', '2024-03-29', 'Andrés Salazar; Pedro López', 'Se entrega el portátil HP ProBook 450, serial SN-AST-010, con cargador original, en buen estado para trabajo en planta 2.', 'Firmada', 'AST-010'),
(3, 'ACT-BAJ-2026-001', 'Baja', 'Acta de baja de AST-029', '2026-01-15', 'Lucía Martínez; Andrés Salazar', 'Se da de baja el PC HP ProDesk 400, serial SN-AST-029, por obsolescencia. Se retiró el disco y se dejó registro fotográfico en bodega.', 'Firmada', 'AST-029'),
(4, 'ACT-BAJ-2026-002', 'Baja', 'Acta de baja de AST-030', '2026-02-03', 'Lucía Martínez; Andrés Salazar', 'Se da de baja la impresora Epson EcoTank L3150, serial SN-AST-030, por daño irreparable en tarjeta principal.', 'Firmada', 'AST-030'),
(5, 'ACT-MAN-2026-001', 'Mantenimiento preventivo', 'Acta de mantenimiento preventivo de AST-019', '2026-02-10', 'Diego Ramírez; Andrés Salazar', 'Se realizó revisión de seguridad, actualizaciones y respaldo de configuración del servidor Dell PowerEdge T350.', 'Pendiente', 'AST-019'),
(6, 'ACT-CIE-2026-001', 'Cierre de ticket', 'Acta de cierre del ticket HD-2026-006', '2026-02-12', 'Diego Ramírez; Fernando Castro', 'Se confirma la solución del ticket de restablecimiento de contraseña, se verificó el acceso y se cerró con encuesta de satisfacción.', 'Firmada', 'HD-2026-006'),
(7, 'ACT-AUD-2026-001', 'Auditoría', 'Acta de auditoría de inventario TI', '2026-02-28', 'Lucía Martínez; Andrés Salazar', 'Se verificó el inventario físico contra el registro, se identificaron 2 equipos por conciliar y se dejaron acciones correctivas.', 'Pendiente', 'AUD-2026-001');

INSERT INTO audits (id, code, scope, auditor, start_date, end_date, status, rating) VALUES
(1, 'AUD-2026-001', 'Inventario de activos y asignaciones', 'Lucía Martínez', '2026-02-20', '2026-02-28', 'En curso', 'En evaluación'),
(2, 'AUD-2026-002', 'Cumplimiento de SLA y cierre de tickets', 'Andrés Salazar', '2026-03-02', '2026-03-09', 'Programada', ''),
(3, 'AUD-2026-003', 'Mantenimiento preventivo y respaldos', 'Diego Ramírez', '2026-01-12', '2026-01-19', 'Cerrada', 'Conforme'),
(4, 'AUD-2026-004', 'Seguridad y control de accesos', 'Diego Ramírez', '2026-03-16', '2026-03-23', 'Programada', '');

INSERT INTO findings (id, code, audit_id, severity, category, evidence, root_cause, corrective_action, responsible, due_date, status) VALUES
(1, 'HAL-2026-001', 1, 'Alta', 'Inventario', '2 equipos en bodega sin acta de devolución actualizada.', 'Devoluciones sin registro oportuno en el sistema.', 'Actualizar actas de devolución y conciliar bodega.', 'Andrés Salazar', '2026-03-13', 'En Proceso'),
(2, 'HAL-2026-002', 1, 'Media', 'Asignaciones', '1 asignación sin firma en el acta de entrega.', 'Entrega urgente sin firma al cierre del día.', 'Obtener firma y archivar el acta.', 'Andrés Salazar', '2026-03-06', 'Abierto'),
(3, 'HAL-2026-003', 2, 'Media', 'SLA', '3 tickets cerrados fuera del plazo SLA sin justificación registrada.', 'Carga concentrada en un técnico en semana pico.', 'Redistribuir carga y registrar justificación en el ticket.', 'Carlos Méndez', '2026-03-16', 'Abierto'),
(4, 'HAL-2026-004', 3, 'Baja', 'Mantenimiento', '1 mantenimiento sin acta firmada.', 'Acta pendiente de firma al cierre de la jornada.', 'Firmar y archivar el acta de mantenimiento.', 'Diego Ramírez', '2026-02-28', 'En Proceso'),
(5, 'HAL-2026-005', 3, 'Crítica', 'Respaldos', 'Respaldo del servidor sin verificación de restauración.', 'Sin prueba periódica de restauración.', 'Programar prueba de restauración y dejar evidencia.', 'Diego Ramírez', '2026-03-05', 'Abierto'),
(6, 'HAL-2026-006', 4, 'Alta', 'Accesos', '2 cuentas de usuarios retirados seguían activas en revisión.', 'Sin checklist de retiro al cerrar acceso.', 'Depurar cuentas y aplicar checklist de retiro.', 'Laura Quintero', '2026-03-20', 'Abierto'),
(7, 'HAL-2026-007', 1, 'Baja', 'Inventario', 'Etiqueta deteriorada en 1 equipo de bodega.', 'Desgaste por manipulación.', 'Reemplazar etiqueta y verificar serial.', 'Sofía Herrera', '2026-03-10', 'Cerrado'),
(8, 'HAL-2026-008', 2, 'Media', 'Tickets', '1 ticket cerrado sin encuesta de satisfacción.', 'Cierre sin enviar encuesta al solicitante.', 'Enviar encuesta y registrar resultado.', 'Laura Quintero', '2026-03-09', 'En Proceso');
