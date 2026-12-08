import { defineHandlers, Invalid, NotFound, sql } from "@app/server";
import { api, type AppUser, type Asset, type AssetDisposal, type Assignment, type Audit, type AuditEntry, type BackupRecord, type Department, type Equipment, type FaqVote, type Finding, type KpiGoal, type KnowledgeArticle, type LicenseContract, type Maintenance, type Minute, type Notification, type Settings, type Supplier, type Survey, type Ticket, type TicketComment, type TicketHistory } from "./api";

type TicketRow = { id: number; title: string; description: string; category: string; priority: string; status: string; requester: string; department: string; assignee: string; created_at: string; updated_at: string; closed_at: string | null };
type DepartmentRow = { id: number; name: string; manager: string; created_at: string };
type UserRow = { id: number; name: string; role: string; department: string; email: string; phone: string; site: string; equipment: string; is_technician: number; specialty: string; access_role: string; is_active: number; created_at: string; updated_at: string };
type SurveyRow = { id: number; ticket_id: number; rating: number; comment: string; created_at: string };
type EquipmentRow = { id: number; asset_code: string; type: string; brand: string; model: string; serial: string; os: string; location: string; department: string; assigned_user: string; purchase_date: string; warranty_until: string; status: string; created_at: string; updated_at: string };
type CommentRow = { id: number; ticket_id: number; author: string; body: string; internal: number; created_at: string };
type HistoryRow = { id: number; ticket_id: number; kind: string; detail: string; author: string; created_at: string };
type MaintenanceRow = { id: number; equipment_id: number; type: string; technician: string; scheduled_date: string; frequency: string; status: string; notes: string; created_at: string; updated_at: string };
type SettingsRow = { id: number; company_name: string; nit: string; slogan: string; city: string; phone: string; email: string; address: string; primary_color: string; logo_key: string; hours_start: string; hours_end: string; work_days: string; active_categories: string; sla_alta: number; sla_media: number; sla_baja: number; welcome_message: string; closing_message: string; updated_at: string };
type NotificationRow = { id: number; type: string; ticket_id: number | null; maintenance_id: number | null; title: string; detail: string; is_read: number; created_at: string };
type FaqVoteRow = { faq_id: number; helpful: number; not_helpful: number; updated_at: string };
type KpiGoalRow = { month: string; resolved_target: number; sla_target: number; satisfaction_target: number; resolution_target_hours: number; updated_at: string };
type AuditRow = { id: number; created_at: string; actor: string; module: string; action_type: string; detail: string; entity_id: number | null; entity_label: string };
type BackupRow = { id: number; created_at: string; actor: string; size_bytes: number; ticket_count: number; user_count: number; equipment_count: number; maintenance_count: number; survey_count: number };

const toTicket = (r: TicketRow): Ticket => ({ id: r.id, title: r.title, description: r.description, category: r.category, priority: r.priority, status: r.status, requester: r.requester, department: r.department, assignee: r.assignee, createdAt: r.created_at, updatedAt: r.updated_at, closedAt: r.closed_at });
const toDept = (r: DepartmentRow): Department => ({ id: r.id, name: r.name, manager: r.manager, createdAt: r.created_at });
const toUser = (r: UserRow): AppUser => ({ id: r.id, name: r.name, role: r.role, department: r.department, email: r.email, phone: r.phone, site: r.site, equipment: r.equipment, isTechnician: r.is_technician === 1, specialty: r.specialty ?? "", accessRole: r.access_role ?? "Solicitante", isActive: r.is_active !== 0, createdAt: r.created_at, updatedAt: r.updated_at });
const toSurvey = (r: SurveyRow): Survey => ({ id: r.id, ticketId: r.ticket_id, rating: r.rating, comment: r.comment, createdAt: r.created_at });
const toEquipment = (r: EquipmentRow): Equipment => ({ id: r.id, assetCode: r.asset_code, type: r.type, brand: r.brand, model: r.model, serial: r.serial, os: r.os, location: r.location, department: r.department, assignedUser: r.assigned_user, purchaseDate: r.purchase_date, warrantyUntil: r.warranty_until, status: r.status, createdAt: r.created_at, updatedAt: r.updated_at });
const toComment = (r: CommentRow): TicketComment => ({ id: r.id, ticketId: r.ticket_id, author: r.author, body: r.body, internal: r.internal === 1, createdAt: r.created_at });
const toHistory = (r: HistoryRow): TicketHistory => ({ id: r.id, ticketId: r.ticket_id, kind: r.kind, detail: r.detail, author: r.author, createdAt: r.created_at });
const toMaintenance = (r: MaintenanceRow): Maintenance => ({ id: r.id, equipmentId: r.equipment_id, type: r.type, technician: r.technician, scheduledDate: r.scheduled_date, frequency: r.frequency, status: r.status, notes: r.notes, createdAt: r.created_at, updatedAt: r.updated_at });

function parseCategories(v: string): string[] {
  try { const p = JSON.parse(v); return Array.isArray(p) ? p.filter((x) => typeof x === "string") : []; } catch { return []; }
}
async function readSettings(db: any, blobs: any): Promise<Settings> {
  const r = await db.first<SettingsRow>(sql`SELECT * FROM app_settings WHERE id = 1`);
  if (!r) throw new NotFound("La configuración no está disponible.");
  // Un logo faltante o caducado nunca debe tumbar la configuración ni el Dashboard:
  // si no se puede resolver, se devuelve null y la interfaz muestra el icono por defecto.
  let logoUrl: string | null = null;
  // Solo lectura: una clave "blob:..." es una URL temporal del navegador y
  // un archivo faltante devuelve null; en ambos casos la interfaz muestra
  // las iniciales de la empresa y el Dashboard sigue cargando.
  if (r.logo_key && !r.logo_key.startsWith("blob:")) {
    try { logoUrl = await blobs.getUrl(r.logo_key); } catch { logoUrl = null; }
  }
  return { id: r.id, companyName: r.company_name, nit: r.nit, slogan: r.slogan, city: r.city, phone: r.phone, email: r.email, address: r.address, primaryColor: r.primary_color, logoKey: r.logo_key, logoUrl, hoursStart: r.hours_start, hoursEnd: r.hours_end, workDays: r.work_days, activeCategories: parseCategories(r.active_categories), slaAlta: r.sla_alta, slaMedia: r.sla_media, slaBaja: r.sla_baja, welcomeMessage: r.welcome_message, closingMessage: r.closing_message, updatedAt: r.updated_at };
}
function requireSignedIn(_getUser: () => { id: string; isOwner: boolean } | undefined) {
  // Sin inicio de sesión: la app abre directo y no exige sesión.
  return undefined;
}
function requireOwner(_getUser: () => { id: string; isOwner: boolean } | undefined) {
  // Sin inicio de sesión: no hay bloqueo por creador; la configuración,
  // el respaldo y las metas están disponibles al abrir la app.
  return undefined;
}
async function addHistory(db: any, ticketId: number, kind: string, detail: string, author: string) {
  await db.run(sql`INSERT INTO ticket_history (ticket_id, kind, detail, author) VALUES (${ticketId}, ${kind}, ${detail}, ${author})`);
}
const toNotification = (r: NotificationRow): Notification => ({ id: r.id, type: r.type, ticketId: r.ticket_id, maintenanceId: r.maintenance_id, title: r.title, detail: r.detail, isRead: r.is_read === 1, createdAt: r.created_at });
const toFaqVote = (r: FaqVoteRow): FaqVote => ({ faqId: r.faq_id, helpful: r.helpful, notHelpful: r.not_helpful, updatedAt: r.updated_at });
const toKpiGoal = (r: KpiGoalRow): KpiGoal => ({ month: r.month, resolvedTarget: r.resolved_target, slaTarget: r.sla_target, satisfactionTarget: r.satisfaction_target, resolutionTargetHours: r.resolution_target_hours, updatedAt: r.updated_at });
async function addNotification(db: any, type: string, ticketId: number | null, maintenanceId: number | null, title: string, detail: string) {
  await db.run(sql`INSERT INTO notifications (type, ticket_id, maintenance_id, title, detail) VALUES (${type}, ${ticketId}, ${maintenanceId}, ${title}, ${detail})`);
}
const toAudit = (r: AuditRow): AuditEntry => ({ id: r.id, createdAt: r.created_at, actor: r.actor, module: r.module, actionType: r.action_type, detail: r.detail, entityId: r.entity_id, entityLabel: r.entity_label });
const toBackup = (r: BackupRow): BackupRecord => ({ id: r.id, createdAt: r.created_at, actor: r.actor, sizeBytes: r.size_bytes, ticketCount: r.ticket_count, userCount: r.user_count, equipmentCount: r.equipment_count, maintenanceCount: r.maintenance_count, surveyCount: r.survey_count });
function actorFor(getUser: () => { id: string; isOwner: boolean } | undefined, fallback = "") {
  const u = getUser();
  if (u?.isOwner) return "Creador de la app";
  return fallback.trim() || "Usuario";
}
async function logAudit(db: any, actor: string, module: string, actionType: string, detail: string, entityId: number | null = null, entityLabel = "") {
  try { await db.run(sql`INSERT INTO audit_log (actor, module, action_type, detail, entity_id, entity_label) VALUES (${actor}, ${module}, ${actionType}, ${detail}, ${entityId}, ${entityLabel})`); } catch { /* el registro principal ya se guardó; la auditoría no debe bloquearlo */ }
}
function asArray(v: unknown): any[] { return Array.isArray(v) ? v : []; }
function cleanText(v: unknown, max = 500) { return typeof v === "string" ? v.slice(0, max) : ""; }
function cleanNumber(v: unknown, fallback = 0) { const n = Number(v); return Number.isFinite(n) ? n : fallback; }

async function ensureExampleData(db: any) {
    const count = async (table: string) => {
      const queries: Record<string, any> = {
        users: sql`SELECT COUNT(*) AS c FROM users`,
        tickets: sql`SELECT COUNT(*) AS c FROM tickets`,
        equipment: sql`SELECT COUNT(*) AS c FROM equipment`,
        maintenance: sql`SELECT COUNT(*) AS c FROM maintenance`,
        surveys: sql`SELECT COUNT(*) AS c FROM surveys`,
        ticket_comments: sql`SELECT COUNT(*) AS c FROM ticket_comments`,
        ticket_history: sql`SELECT COUNT(*) AS c FROM ticket_history`,
      };
      const row = await db.first<{ c: number }>(queries[table]);
      return row?.c ?? 0;
    };
    const before = {
      users: await count("users"),
      tickets: await count("tickets"),
      equipment: await count("equipment"),
      maintenance: await count("maintenance"),
      surveys: await count("surveys"),
      comments: await count("ticket_comments"),
      history: await count("ticket_history"),
    };
    const iso = (daysAgo: number, hour = 9) => { const d = new Date(Date.now() - daysAgo * 86400000); d.setUTCHours(hour, 0, 0, 0); return d.toISOString(); };
    const day = (offset: number) => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
    let seeded = false;
    if (before.users === 0) {
      seeded = true;
      const users: any[][] = [
        [1, "Ana María Torres", "Técnica de Soporte", "Sistemas", "ana.torres@empresa.com", "300 111 0001", "Oficina central", "ACT-001", 1, "Hardware", "Técnico"],
        [2, "Carlos Méndez", "Técnico de Redes", "Sistemas", "carlos.mendez@empresa.com", "300 111 0002", "Oficina central", "ACT-002", 1, "Redes", "Técnico"],
        [3, "Laura Quintero", "Técnica de Software", "Sistemas", "laura.quintero@empresa.com", "300 111 0003", "Oficina central", "ACT-003", 1, "Software", "Técnico"],
        [4, "Diego Ramírez", "Técnico de Seguridad", "Sistemas", "diego.ramirez@empresa.com", "300 111 0004", "Oficina central", "ACT-004", 1, "Seguridad", "Técnico"],
        [5, "Sofía Herrera", "Técnica de Impresión", "Sistemas", "sofia.herrera@empresa.com", "300 111 0005", "Oficina central", "ACT-005", 1, "Impresoras", "Técnico"],
        [6, "Andrés Salazar", "Técnico de Soporte", "Sistemas", "andres.salazar@empresa.com", "300 111 0006", "Oficina central", "ACT-006", 1, "General", "Técnico"],
        [7, "María Gómez", "Analista Contable", "Contabilidad", "maria.gomez@empresa.com", "300 222 0001", "Planta 1", "ACT-007", 0, "General", "Solicitante"],
        [8, "Juan Pérez", "Ejecutivo de Ventas", "Ventas", "juan.perez@empresa.com", "300 222 0002", "Planta 1", "ACT-008", 0, "General", "Solicitante"],
        [9, "Camila Rojas", "Asistente de Recursos Humanos", "Recursos Humanos", "camila.rojas@empresa.com", "300 222 0003", "Planta 1", "ACT-009", 0, "General", "Solicitante"],
        [10, "Pedro López", "Coordinador de Operaciones", "Operaciones", "pedro.lopez@empresa.com", "300 222 0004", "Planta 2", "ACT-010", 0, "General", "Solicitante"],
        [11, "Lucía Martínez", "Gerente Administrativa", "Gerencia", "lucia.martinez@empresa.com", "300 222 0005", "Planta 1", "ACT-011", 0, "General", "Solicitante"],
        [12, "Fernando Castro", "Agente de Call Center", "Call Center", "fernando.castro@empresa.com", "300 222 0006", "Planta 2", "ACT-012", 0, "General", "Solicitante"],
      ];
      await db.batch(users.map((u) => sql`INSERT OR IGNORE INTO users (id, name, role, department, email, phone, site, equipment, is_technician, specialty, access_role, is_active, created_at, updated_at) VALUES (${u[0]}, ${u[1]}, ${u[2]}, ${u[3]}, ${u[4]}, ${u[5]}, ${u[6]}, ${u[7]}, ${u[8]}, ${u[9]}, ${u[10]}, ${1}, ${iso(30)}, ${iso(30)})`));
    }
    if (before.equipment === 0) {
      seeded = true;
      const eq: any[][] = [
        [1, "ACT-001", "Portátil", "HP", "ProBook 440", "SN-HP-001", "Windows 11 Pro", "Planta 1, oficina 101", "Sistemas", "Ana María Torres", "2024-03-10", "2027-03-10", "Activo"],
        [2, "ACT-002", "Portátil", "Lenovo", "ThinkPad T14", "SN-LN-002", "Windows 11 Pro", "Planta 1, oficina 102", "Sistemas", "Carlos Méndez", "2024-04-12", "2027-04-12", "Activo"],
        [3, "ACT-003", "Portátil", "Dell", "Latitude 5540", "SN-DL-003", "Windows 11 Pro", "Planta 1, oficina 103", "Sistemas", "Laura Quintero", "2024-05-08", "2027-05-08", "Activo"],
        [4, "ACT-004", "PC Escritorio", "HP", "ProDesk 400", "SN-HP-004", "Windows 11 Pro", "Planta 1, oficina 104", "Sistemas", "Diego Ramírez", "2023-11-20", "2026-11-20", "Activo"],
        [5, "ACT-005", "PC Escritorio", "Lenovo", "ThinkCentre M70", "SN-LN-005", "Windows 11 Pro", "Planta 2, oficina 201", "Sistemas", "Sofía Herrera", "2023-10-15", "2026-10-15", "Activo"],
        [6, "ACT-006", "PC Escritorio", "Dell", "OptiPlex 7010", "SN-DL-006", "Windows 11 Pro", "Planta 2, oficina 202", "Sistemas", "Andrés Salazar", "2024-01-18", "2027-01-18", "Activo"],
        [7, "ACT-007", "Portátil", "HP", "EliteBook 840", "SN-HP-007", "Windows 11 Pro", "Planta 1, oficina 110", "Contabilidad", "María Gómez", "2024-02-22", "2027-02-22", "Activo"],
        [8, "ACT-008", "Portátil", "Lenovo", "IdeaPad Slim 3", "SN-LN-008", "Windows 11 Home", "Planta 1, oficina 111", "Ventas", "Juan Pérez", "2024-06-05", "2027-06-05", "Activo"],
        [9, "ACT-009", "PC Escritorio", "Dell", "OptiPlex 3090", "SN-DL-009", "Windows 11 Pro", "Planta 1, oficina 112", "Recursos Humanos", "Camila Rojas", "2023-09-14", "2026-09-14", "Activo"],
        [10, "ACT-010", "Portátil", "HP", "ProBook 450", "SN-HP-010", "Windows 11 Pro", "Planta 2, oficina 210", "Operaciones", "Pedro López", "2024-03-28", "2027-03-28", "Activo"],
        [11, "ACT-011", "Portátil", "Dell", "XPS 13", "SN-DL-011", "Windows 11 Pro", "Planta 1, oficina 120", "Gerencia", "Lucía Martínez", "2024-07-11", "2027-07-11", "Activo"],
        [12, "ACT-012", "PC Escritorio", "Lenovo", "ThinkCentre M90", "SN-LN-012", "Windows 11 Pro", "Planta 2, oficina 211", "Call Center", "Fernando Castro", "2023-12-02", "2026-12-02", "En Reparación"],
        [13, "ACT-013", "Monitor", "HP", "E24 G5", "SN-HP-013", "", "Planta 1, oficina 101", "Sistemas", "", "2024-03-10", "2027-03-10", "Activo"],
        [14, "ACT-014", "Monitor", "Dell", "P2422H", "SN-DL-014", "", "Planta 2, oficina 201", "Operaciones", "", "2024-03-28", "2027-03-28", "Disponible"],
        [15, "ACT-015", "Impresora", "Epson", "EcoTank L3250", "SN-EP-015", "", "Planta 1, recepción", "Recursos Humanos", "", "2023-08-19", "2026-08-19", "Activo"],
        [16, "ACT-016", "Impresora", "HP", "LaserJet Pro M404", "SN-HP-016", "", "Planta 2, oficina 210", "Operaciones", "", "2023-08-19", "2026-08-19", "En Reparación"],
        [17, "ACT-017", "Teléfono IP", "HP", "Poly VVX 250", "SN-HP-017", "", "Planta 1, oficina 111", "Ventas", "Juan Pérez", "2024-01-10", "2027-01-10", "Activo"],
        [18, "ACT-018", "Teléfono IP", "Dell", "Poly VVX 150", "SN-DL-018", "", "Planta 2, oficina 211", "Call Center", "Fernando Castro", "2024-01-10", "2027-01-10", "Activo"],
        [19, "ACT-019", "Servidor", "Dell", "PowerEdge T350", "SN-DL-019", "Windows Server 2022", "Cuarto de servidores", "Sistemas", "", "2023-05-30", "2026-05-30", "Activo"],
        [20, "ACT-020", "Switch", "HP", "Aruba 1930", "SN-HP-020", "", "Cuarto de servidores", "Sistemas", "", "2023-05-30", "2026-05-30", "Activo"],
      ];
      await db.batch(eq.map((e) => sql`INSERT OR IGNORE INTO equipment (id, asset_code, type, brand, model, serial, os, location, department, assigned_user, purchase_date, warranty_until, status, created_at, updated_at) VALUES (${e[0]}, ${e[1]}, ${e[2]}, ${e[3]}, ${e[4]}, ${e[5]}, ${e[6]}, ${e[7]}, ${e[8]}, ${e[9]}, ${e[10]}, ${e[11]}, ${e[12]}, ${iso(30)}, ${iso(30)})`));
    }
    if (before.tickets === 0) {
      seeded = true;
      const tk: any[][] = [
        [1, "Portátil no enciende", "El portátil no enciende aunque el cargador está conectado. No muestra ninguna luz.", "Hardware", "Alta", "Abierto", "María Gómez", "Contabilidad", "Ana María Torres", 1, 1, null],
        [2, "Error al abrir archivos de Excel", "Excel se cierra al abrir archivos grandes y muestra un error de memoria.", "Software", "Media", "En curso", "Juan Pérez", "Ventas", "Laura Quintero", 2, 2, null],
        [3, "Sin internet en la planta 2", "Toda la planta 2 quedó sin conexión a internet desde esta mañana.", "Red", "Alta", "En curso", "Pedro López", "Operaciones", "Carlos Méndez", 1, 1, null],
        [4, "Impresora atascada en recepción", "La impresora de recepción tiene papel atascado y no imprime.", "Impresoras", "Media", "Abierto", "Camila Rojas", "Recursos Humanos", "Sofía Herrera", 3, 3, null],
        [5, "No puedo entrar al correo", "El correo pide la contraseña varias veces y no deja entrar.", "Correo", "Alta", "Abierto", "Lucía Martínez", "Gerencia", "Laura Quintero", 2, 2, null],
        [6, "Olvidé mi contraseña", "No recuerdo mi contraseña y no puedo iniciar sesión en el equipo.", "Accesos", "Media", "Resuelto", "Fernando Castro", "Call Center", "Diego Ramírez", 5, 4, 4],
        [7, "Equipo muy lento al iniciar", "El equipo tarda más de 10 minutos en iniciar y abrir programas.", "Software", "Baja", "En curso", "María Gómez", "Contabilidad", "Laura Quintero", 4, 4, null],
        [8, "Monitor parpadea", "El monitor parpadea y a veces se pone en negro por unos segundos.", "Hardware", "Baja", "Abierto", "Juan Pérez", "Ventas", "Ana María Torres", 6, 6, null],
        [9, "La VPN no conecta", "La VPN se queda conectando y luego muestra error de tiempo de espera.", "Red", "Media", "Resuelto", "Camila Rojas", "Recursos Humanos", "Carlos Méndez", 7, 6, 6],
        [10, "Cambiar el tóner de la impresora", "La impresora imprime muy claro y necesita cambio de tóner.", "Impresoras", "Baja", "Cerrado", "Pedro López", "Operaciones", "Sofía Herrera", 10, 9, 9],
        [11, "Acceso a la carpeta compartida", "Necesito acceso a la carpeta compartida del área de ventas.", "Accesos", "Media", "En curso", "Lucía Martínez", "Gerencia", "Diego Ramírez", 3, 3, null],
        [12, "Outlook no sincroniza", "Outlook no descarga los correos nuevos desde ayer.", "Correo", "Media", "Resuelto", "María Gómez", "Contabilidad", "Laura Quintero", 8, 7, 7],
        [13, "Teclado no responde", "Algunas teclas del teclado no responden al escribir.", "Hardware", "Media", "Abierto", "Fernando Castro", "Call Center", "Ana María Torres", 2, 2, null],
        [14, "Actualizar el antivirus", "El antivirus muestra que la base de datos está desactualizada.", "Software", "Baja", "Cerrado", "Juan Pérez", "Ventas", "Diego Ramírez", 12, 11, 11],
        [15, "Switch con fallas intermitentes", "La conexión se cae por momentos en la planta 2. Parece falla del switch.", "Red", "Alta", "Abierto", "Pedro López", "Operaciones", "Carlos Méndez", 1, 1, null],
        [16, "Solicitud de equipo nuevo", "Se necesita un portátil para la nueva persona del área.", "Hardware", "Media", "En curso", "Camila Rojas", "Recursos Humanos", "Andrés Salazar", 4, 4, null],
        [17, "Error de impresora en gerencia", "La impresora de gerencia muestra error y no imprime.", "Impresoras", "Alta", "En curso", "Lucía Martínez", "Gerencia", "Sofía Herrera", 2, 2, null],
        [18, "Mucho correo no deseado", "Llegan muchos correos no deseados a la bandeja principal.", "Correo", "Baja", "Resuelto", "Fernando Castro", "Call Center", "Laura Quintero", 6, 5, 5],
        [19, "Permiso para el sistema contable", "Necesito permiso para consultar el sistema contable.", "Accesos", "Alta", "Abierto", "María Gómez", "Contabilidad", "Diego Ramírez", 1, 1, null],
        [20, "Servidor de archivos lento", "El servidor de archivos responde muy lento al abrir carpetas.", "Hardware", "Alta", "En curso", "Pedro López", "Operaciones", "Andrés Salazar", 3, 3, null],
        [21, "Teléfono IP sin tono", "El teléfono IP de ventas no tiene tono y no recibe llamadas.", "Red", "Media", "Abierto", "Juan Pérez", "Ventas", "Carlos Méndez", 5, 5, null],
        [22, "Instalar programa de diseño", "Se necesita instalar el programa de diseño en el equipo de recursos humanos.", "Software", "Media", "Cerrado", "Camila Rojas", "Recursos Humanos", "Laura Quintero", 9, 8, 8],
        [23, "Pantalla azul al iniciar", "El equipo muestra pantalla azul al iniciar y se reinicia.", "Hardware", "Alta", "Resuelto", "Lucía Martínez", "Gerencia", "Ana María Torres", 7, 6, 6],
        [24, "Acceso a la VPN para nuevo empleado", "El nuevo empleado necesita acceso a la VPN para trabajar desde casa.", "Accesos", "Media", "Abierto", "Fernando Castro", "Call Center", "Diego Ramírez", 2, 2, null],
      ];
      await db.batch(tk.map((t) => sql`INSERT OR IGNORE INTO tickets (id, title, description, category, priority, status, requester, department, assignee, created_at, updated_at, closed_at) VALUES (${t[0]}, ${t[1]}, ${t[2]}, ${t[3]}, ${t[4]}, ${t[5]}, ${t[6]}, ${t[7]}, ${t[8]}, ${iso(t[9])}, ${iso(t[10])}, ${t[11] === null ? null : iso(t[11])})`));
    }
    const ticketsNow = await count("tickets");
    const equipmentNow = await count("equipment");
    if (equipmentNow > 0) {
      seeded = true;
      const mt: any[][] = [
        [1, 1, "Limpieza interna", "Ana María Torres", -3, "Mensual", "Programado", "Limpieza interna y revisión de ventiladores."],
        [2, 15, "Calibración de impresora", "Sofía Herrera", 2, "Trimestral", "Programado", "Calibrar y revisar rodillos de la impresora."],
        [3, 19, "Revisión de seguridad", "Diego Ramírez", 0, "Mensual", "En Curso", "Revisar actualizaciones y accesos del servidor."],
        [4, 20, "Revisión de red", "Carlos Méndez", 5, "Mensual", "Programado", "Revisar puertos y cableado del switch."],
        [5, 2, "Actualización de software", "Laura Quintero", -4, "Mensual", "Completado", "Actualización del sistema y del antivirus."],
        [6, 16, "Calibración de impresora", "Sofía Herrera", 9, "Trimestral", "Programado", "Revisar atascos y cambiar piezas de desgaste."],
        [7, 7, "Backup", "Andrés Salazar", -6, "Semanal", "Completado", "Respaldo de archivos del equipo contable."],
        [8, 10, "Limpieza interna", "Ana María Torres", 15, "Trimestral", "Programado", "Limpieza interna programada del portátil."],
        [9, 3, "Actualización de software", "Laura Quintero", 12, "Mensual", "Programado", "Actualizar sistema y antivirus del portátil."],
        [10, 17, "Revisión de red", "Carlos Méndez", 20, "Trimestral", "Programado", "Revisar teléfono IP y conexión de ventas."],
      ];
      await db.batch(mt.map((m) => sql`INSERT OR IGNORE INTO maintenance (id, equipment_id, type, technician, scheduled_date, frequency, status, notes, created_at, updated_at) VALUES (${m[0]}, ${m[1]}, ${m[2]}, ${m[3]}, ${day(m[4])}, ${m[5]}, ${m[6]}, ${m[7]}, ${iso(7)}, ${iso(7)})`));
    }
    if (ticketsNow > 0) {
      seeded = true;
      const sv: any[][] = [
        [1, 6, 5, "Me ayudaron rápido y quedó funcionando.", 4],
        [2, 9, 4, "Buena atención, solo tardó un poco en conectar.", 6],
        [3, 10, 5, "Cambiaron el tóner y dejaron la impresora lista.", 9],
        [4, 12, 4, "El correo volvió a sincronizar sin perder mensajes.", 7],
        [5, 14, 5, "Actualización lista y equipo más rápido.", 11],
        [6, 23, 4, "Solucionaron la pantalla azul y explicaron qué pasó.", 6],
        [7, 18, 5, "Filtraron el correo no deseado y explicaron cómo reportarlo.", 5],
        [8, 22, 4, "Instalaron el programa y dejaron todo listo para trabajar.", 8],
      ];
      await db.batch(sv.map((s) => sql`INSERT OR IGNORE INTO surveys (id, ticket_id, rating, comment, created_at) VALUES (${s[0]}, ${s[1]}, ${s[2]}, ${s[3]}, ${iso(s[4])})`));
    }
    if (ticketsNow > 0) {
      seeded = true;
      const cm: any[][] = [
        [1, 1, "Ana María Torres", "Revisé el cargador y pedí probar con otro. Quedo atenta al resultado.", 0, 1],
        [2, 3, "Carlos Méndez", "Estoy revisando el switch de la planta 2. Hay un puerto con fallas.", 1, 1],
        [3, 5, "Lucía Martínez", "Ya intenté cambiar la contraseña, pero sigue pidiendo entrar.", 0, 2],
        [4, 6, "Diego Ramírez", "Contraseña restablecida y acceso verificado con el usuario.", 0, 4],
        [5, 9, "Carlos Méndez", "La VPN quedó conectando después de actualizar el perfil.", 0, 6],
        [6, 12, "Laura Quintero", "Se recreó el perfil de Outlook y volvió a sincronizar.", 0, 7],
        [7, 15, "Carlos Méndez", "Nota interna: el switch necesita revisión completa esta semana.", 1, 1],
        [8, 20, "Andrés Salazar", "El servidor responde lento en horas pico. Reviso el uso de disco.", 0, 3],
        [9, 7, "Laura Quintero", "El equipo tarda en iniciar por programas al arranque. Voy a depurarlos.", 0, 4],
        [10, 24, "Diego Ramírez", "Acceso a la VPN creado para el nuevo empleado. Pendiente verificar desde casa.", 0, 2],
      ];
      await db.batch(cm.map((c) => sql`INSERT OR IGNORE INTO ticket_comments (id, ticket_id, author, body, internal, created_at) VALUES (${c[0]}, ${c[1]}, ${c[2]}, ${c[3]}, ${c[4]}, ${iso(c[5])})`));
    }
    if (ticketsNow > 0) {
      seeded = true;
      const hs: any[][] = [
        [1, 1, "Creado", "Ticket abierto con prioridad Alta y categoría Hardware.", "María Gómez", 1],
        [2, 2, "Asignación", "Asignado a Laura Quintero.", "Juan Pérez", 2],
        [3, 3, "Cambio de estado", "Estado: Abierto → En curso.", "Carlos Méndez", 1],
        [4, 4, "Creado", "Ticket abierto con prioridad Media y categoría Impresoras.", "Camila Rojas", 3],
        [5, 6, "Cambio de estado", "Estado: En curso → Resuelto.", "Diego Ramírez", 4],
        [6, 9, "Encuesta", "Encuesta registrada: 4 de 5 estrellas.", "Camila Rojas", 6],
        [7, 10, "Cambio de estado", "Estado: Resuelto → Cerrado.", "Sofía Herrera", 9],
        [8, 12, "Comentario", "Mensaje de Laura Quintero.", "Laura Quintero", 7],
        [9, 15, "Asignación", "Asignado a Carlos Méndez.", "Pedro López", 1],
        [10, 23, "Cambio de estado", "Estado: En curso → Resuelto.", "Ana María Torres", 6],
        [11, 18, "Encuesta", "Encuesta registrada: 5 de 5 estrellas.", "Fernando Castro", 5],
        [12, 22, "Cambio de estado", "Estado: En curso → Cerrado.", "Laura Quintero", 8],
      ];
      await db.batch(hs.map((h) => sql`INSERT OR IGNORE INTO ticket_history (id, ticket_id, kind, detail, author, created_at) VALUES (${h[0]}, ${h[1]}, ${h[2]}, ${h[3]}, ${h[4]}, ${iso(h[5])})`));
    }
    // Votos FAQ, auditoría y respaldo inicial: INSERT OR IGNORE para no duplicar.
    const faqSeed: any[][] = [
      [1, 12, 2], [2, 9, 1], [3, 11, 3], [4, 8, 2], [5, 7, 1], [6, 10, 2],
    ];
    await db.batch(faqSeed.map((f) => sql`INSERT OR IGNORE INTO faq_votes (faq_id, helpful, not_helpful, updated_at) VALUES (${f[0]}, ${f[1]}, ${f[2]}, ${iso(2)})`));
    const auditSeed: any[][] = [
      [1, "Tickets", "Crear", "Ticket creado: Portátil no enciende · Hardware · Prioridad Alta · Solicitante María Gómez.", 1, "Portátil no enciende", 1],
      [2, "Usuarios", "Crear", "Usuario creado: Ana María Torres · Técnica de Soporte · Sistemas · Técnico (Hardware).", 1, "Ana María Torres", 2],
      [3, "Inventario", "Crear", "Equipo creado: ACT-001 · Portátil HP ProBook 440 · Estado Activo · Asignado a Ana María Torres.", 1, "ACT-001", 3],
      [4, "Mantenimiento", "Crear", "Mantenimiento programado: Limpieza interna para ACT-001 · Mensual · Técnico Ana María Torres.", 1, "ACT-001", 4],
      [5, "Encuestas", "Calificar", "Encuesta del ticket #000006: 5 de 5 estrellas.", 6, "Olvidé mi contraseña", 4],
      [6, "Configuración", "Editar", "Configuración inicial cargada: SLA Alta 8 h, Media 24 h, Baja 48 h · Horario 08:00–18:00.", 1, "Mesa de Ayuda TI", 5],
      [7, "Respaldo", "Respaldar", "Respaldo inicial creado con los datos de ejemplo de todos los módulos.", 1, "Respaldo #1", 5],
      [8, "Preguntas frecuentes", "Calificar", "Voto en la pregunta frecuente #1: útil.", 1, "Pregunta #1", 6],
      [9, "Metas", "Editar", "Metas guardadas: 50 resueltos, SLA 95%, satisfacción 4.5/5, resolución 24 h.", null, "Metas del mes", 6],
      [10, "Departamentos", "Editar", "Responsable de Sistemas asignado al abrir la mesa de ayuda.", 1, "Sistemas", 7],
    ];
    await db.batch(auditSeed.map((a) => sql`INSERT OR IGNORE INTO audit_log (id, actor, module, action_type, detail, entity_id, entity_label, created_at) VALUES (${a[0]}, ${"Sistema"}, ${a[1]}, ${a[2]}, ${a[3]}, ${a[4]}, ${a[5]}, ${iso(a[6])})`));
    await db.run(sql`INSERT OR IGNORE INTO backups (id, actor, size_bytes, ticket_count, user_count, equipment_count, maintenance_count, survey_count, created_at) VALUES (${1}, ${"Sistema"}, ${42000}, ${24}, ${12}, ${20}, ${10}, ${8}, ${iso(1)})`);
}

export const handlers = defineHandlers(api, {
  async manageThemePreference({ theme }, { db }) {
    if (theme) {
      const row = await db.first<{ theme: string }>(sql`INSERT INTO theme_preference (id, theme) VALUES (1, ${theme}) ON CONFLICT(id) DO UPDATE SET theme = excluded.theme, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') RETURNING *`);
      return { theme: row?.theme ?? theme };
    }
    const row = await db.first<{ theme: string }>(sql`SELECT theme FROM theme_preference WHERE id = 1`);
    return { theme: row?.theme === "oscuro" ? "oscuro" : "claro" };
  },
  async getSettings(_input, { db, blobs }) {
    const settings = await readSettings(db, blobs);
    return { settings, viewer: { isOwner: true, signedIn: true } };
  },
  async updateSettings(input, { db, getUser, blobs }) {
    requireOwner(getUser);
    if (!/^#[0-9a-fA-F]{6}$/.test(input.primaryColor)) throw new Invalid("El color principal debe ser un código hexadecimal, por ejemplo #1638D6.");
    if (!/^\d{2}:\d{2}$/.test(input.hoursStart) || !/^\d{2}:\d{2}$/.test(input.hoursEnd)) throw new Invalid("El horario debe tener el formato HH:MM.");
    await db.run(sql`UPDATE app_settings SET company_name = ${input.companyName}, nit = ${input.nit}, slogan = ${input.slogan}, city = ${input.city}, phone = ${input.phone}, email = ${input.email}, address = ${input.address}, primary_color = ${input.primaryColor}, hours_start = ${input.hoursStart}, hours_end = ${input.hoursEnd}, work_days = ${input.workDays}, active_categories = ${JSON.stringify(input.activeCategories)}, sla_alta = ${input.slaAlta}, sla_media = ${input.slaMedia}, sla_baja = ${input.slaBaja}, welcome_message = ${input.welcomeMessage}, closing_message = ${input.closingMessage}, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = 1`);
    await logAudit(db, actorFor(getUser), "Configuración", "Editar", `Configuración actualizada: empresa ${input.companyName}, SLA Alta ${input.slaAlta} h, Media ${input.slaMedia} h, Baja ${input.slaBaja} h.`, 1, input.companyName);
    return readSettings(db, blobs);
  },
  async updateUserAccess({ id, accessRole, isActive }, { db, getUser }) {
    requireOwner(getUser);
    const row = await db.first<UserRow>(sql`UPDATE users SET access_role = ${accessRole}, is_active = ${isActive ? 1 : 0}, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ${id} RETURNING *`);
    if (!row) throw new NotFound("Ese usuario ya no existe.");
    await logAudit(db, actorFor(getUser), "Usuarios", "Editar", `Acceso de ${row.name} cambiado a rol ${accessRole}, ${isActive ? "activo" : "inactivo"}.`, row.id, row.name);
    return toUser(row);
  },
  async requestLogoUpload({ size, contentType }, { getUser, blobs }) {
    requireOwner(getUser);
    if (!contentType.startsWith("image/")) throw new Invalid("El logo debe ser una imagen.");
    const key = `logos/${crypto.randomUUID()}`;
    return await blobs.createUpload(key, { size, contentType, access: "app" });
  },
  async finalizeLogoUpload({ receipt }, { db, getUser, blobs }) {
    requireOwner(getUser);
    const stored = await blobs.verifyUpload(receipt);
    const existing = await db.first<{ operation_id: string; logo_key: string }>(sql`SELECT * FROM logo_uploads WHERE operation_id = ${stored.operationId}`);
    if (existing) return readSettings(db, blobs);
    const current = await db.first<SettingsRow>(sql`SELECT * FROM app_settings WHERE id = 1`);
    await db.batch([
      sql`INSERT INTO logo_uploads (operation_id, logo_key) VALUES (${stored.operationId}, ${stored.key})`,
      sql`UPDATE app_settings SET logo_key = ${stored.key}, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = 1`,
    ]);
    if (current?.logo_key && current.logo_key !== stored.key) { try { await blobs.delete(current.logo_key); } catch { /* keep the new logo even if the old file cannot be removed */ } }
    return readSettings(db, blobs);
  },
  async listTickets(_input, { db, getUser }) {
    requireSignedIn(getUser);
    const rows = await db.all<TicketRow>(sql`SELECT * FROM tickets ORDER BY id DESC`);
    return rows.map(toTicket);
  },
  async createTicket({ title, description, category, priority, requester, department, assignee }, { db, getUser }) {
    requireSignedIn(getUser);
    const row = await db.first<TicketRow>(sql`INSERT INTO tickets (title, description, category, priority, status, requester, department, assignee) VALUES (${title}, ${description}, ${category}, ${priority}, ${"Abierto"}, ${requester}, ${department}, ${assignee}) RETURNING *`);
    const created = toTicket(row!);
    await logAudit(db, actorFor(getUser, requester), "Tickets", "Crear", `Ticket creado: ${title} · ${category} · Prioridad ${priority} · Solicitante ${requester}${assignee ? ` · Asignado a ${assignee}` : ""}.`, created.id, title);
    await addHistory(db, created.id, "Creado", `Ticket abierto con prioridad ${priority} y categoría ${category}.`, requester);
    if (assignee) await addHistory(db, created.id, "Asignación", `Asignado a ${assignee}.`, requester);
    await addNotification(db, "Ticket nuevo", created.id, null, `Ticket #${String(created.id).padStart(3, "0")} abierto`, `${created.title} · ${category} · Prioridad ${priority}.`);
    if (assignee) await addNotification(db, "Ticket asignado", created.id, null, `Ticket #${String(created.id).padStart(3, "0")} asignado a ${assignee}`, created.title);
    return created;
  },
  async updateTicket({ id, title, description, category, priority, requester, department, status, assignee }: any, { db, getUser }) {
    requireSignedIn(getUser);
    const before = await db.first<TicketRow>(sql`SELECT * FROM tickets WHERE id = ${id}`);
    if (!before) throw new NotFound("Ese ticket ya no existe.");
    if (!status && assignee === undefined && title === undefined && description === undefined && category === undefined && priority === undefined && requester === undefined && department === undefined) throw new Invalid("Indica qué cambiar del ticket.");
    const newStatus = status ?? before.status;
    const newAssignee = assignee ?? before.assignee;
    const newTitle = title ?? before.title;
    const newDescription = description ?? before.description;
    const newCategory = category ?? before.category;
    const newPriority = priority ?? before.priority;
    const newRequester = requester ?? before.requester;
    const newDepartment = department ?? before.department;
    const closed = newStatus === "Resuelto" || newStatus === "Cerrado";
    const row = await db.first<TicketRow>(sql`UPDATE tickets SET title = ${newTitle}, description = ${newDescription}, category = ${newCategory}, priority = ${newPriority}, requester = ${newRequester}, department = ${newDepartment}, status = ${newStatus}, assignee = ${newAssignee}, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now'), closed_at = CASE WHEN ${closed} THEN COALESCE(closed_at, strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) ELSE NULL END WHERE id = ${id} RETURNING *`);
    if (row && before.status !== newStatus) {
      await addHistory(db, id, "Cambio de estado", `Estado: ${before.status} → ${newStatus}.`, row.assignee || before.requester);
      await logAudit(db, actorFor(getUser, row.assignee || before.requester), "Tickets", "Cambiar estado", `Ticket #${String(id).padStart(3, "0")} cambió de ${before.status} a ${newStatus}.`, id, before.title);
    }
    if (row && before.assignee !== newAssignee) {
      await addHistory(db, id, "Asignación", newAssignee ? `Reasignado de ${before.assignee || "Sin asignar"} a ${newAssignee}.` : `Se quitó la asignación de ${before.assignee || "Sin asignar"}.`, newAssignee || before.requester);
      if (newAssignee) await addNotification(db, "Ticket asignado", id, null, `Ticket #${String(id).padStart(3, "0")} asignado a ${newAssignee}`, row.title);
      await logAudit(db, actorFor(getUser, newAssignee || before.requester), "Tickets", "Asignar", newAssignee ? `Ticket #${String(id).padStart(3, "0")} asignado a ${newAssignee} (antes ${before.assignee || "Sin asignar"}).` : `Ticket #${String(id).padStart(3, "0")} quedó sin asignar (antes ${before.assignee || "Sin asignar"}).`, id, before.title);
    }
    return toTicket(row!);
  },
  async listUsersDepartments(_input, { db, getUser }) {
    requireSignedIn(getUser);
    const [userRows, deptRows] = await Promise.all([
      db.all<UserRow>(sql`SELECT * FROM users ORDER BY name`),
      db.all<DepartmentRow>(sql`SELECT * FROM departments ORDER BY name`),
    ]);
    return { users: userRows.map(toUser), departments: deptRows.map(toDept) };
  },
  async updateDepartment({ id, manager }, { db, getUser }) {
    requireSignedIn(getUser);
    const row = await db.first<DepartmentRow>(sql`UPDATE departments SET manager = ${manager} WHERE id = ${id} RETURNING *`);
    if (!row) throw new NotFound("Ese departamento ya no existe.");
    await logAudit(db, actorFor(getUser), "Departamentos", "Editar", `Responsable de ${row.name} cambiado a ${manager || "Sin asignar"}.`, row.id, row.name);
    return toDept(row);
  },

  async createUser({ name, role, department, email, phone, site, equipment, isTechnician, specialty }, { db, getUser }) {
    requireSignedIn(getUser);
    const row = await db.first<UserRow>(sql`INSERT INTO users (name, role, department, email, phone, site, equipment, is_technician, specialty) VALUES (${name}, ${role}, ${department}, ${email}, ${phone}, ${site}, ${equipment}, ${isTechnician ? 1 : 0}, ${specialty}) RETURNING *`);
    await logAudit(db, actorFor(getUser), "Usuarios", "Crear", `Usuario creado: ${name} · ${role} · ${department}${isTechnician ? ` · Técnico (${specialty})` : ""}.`, row!.id, name);
    return toUser(row!);
  },
  async updateUser({ id, name, role, department, email, phone, site, equipment, isTechnician, specialty }, { db, getUser }) {
    requireSignedIn(getUser);
    const row = await db.first<UserRow>(sql`UPDATE users SET name = ${name}, role = ${role}, department = ${department}, email = ${email}, phone = ${phone}, site = ${site}, equipment = ${equipment}, is_technician = ${isTechnician ? 1 : 0}, specialty = ${specialty}, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ${id} RETURNING *`);
    if (!row) throw new NotFound("Ese usuario ya no existe.");
    await logAudit(db, actorFor(getUser), "Usuarios", "Editar", `Usuario actualizado: ${name} · ${role} · ${department}${isTechnician ? ` · Técnico (${specialty})` : ""}.`, row.id, name);
    return toUser(row);
  },
  async listSurveysFaqVotes(_input, { db, getUser }) {
    requireSignedIn(getUser);
    const [surveyRows, voteRows] = await Promise.all([db.all<SurveyRow>(sql`SELECT * FROM surveys ORDER BY id DESC`), db.all<FaqVoteRow>(sql`SELECT * FROM faq_votes ORDER BY faq_id`)]);
    return { surveys: surveyRows.map(toSurvey), faqVotes: voteRows.map(toFaqVote) };
  },
  async createSurvey({ ticketId, rating, comment }, { db, getUser }) {
    requireSignedIn(getUser);
    const ticket = await db.first<TicketRow>(sql`SELECT * FROM tickets WHERE id = ${ticketId}`);
    if (!ticket) throw new NotFound("Ese ticket ya no existe.");
    if (ticket.status !== "Resuelto" && ticket.status !== "Cerrado") throw new Invalid("La encuesta solo se registra cuando el ticket está Resuelto o Cerrado.");
    const existing = await db.first<SurveyRow>(sql`SELECT * FROM surveys WHERE ticket_id = ${ticketId}`);
    if (existing) throw new Invalid("Ese ticket ya tiene una encuesta registrada.");
    const row = await db.first<SurveyRow>(sql`INSERT INTO surveys (ticket_id, rating, comment) VALUES (${ticketId}, ${rating}, ${comment}) RETURNING *`);
    await addHistory(db, ticketId, "Encuesta", `Encuesta registrada: ${rating} de 5 estrellas.`, ticket.requester);
    await logAudit(db, actorFor(getUser, ticket.requester), "Encuestas", "Calificar", `Encuesta del ticket #${String(ticketId).padStart(3, "0")}: ${rating} de 5 estrellas${comment ? ` · ${comment.slice(0, 140)}` : ""}.`, ticketId, ticket.title);
    return toSurvey(row!);
  },
  async listEquipmentMaintenance(_input, { db, getUser }) {
    requireSignedIn(getUser);
    const [eqRows, maintRows] = await Promise.all([db.all<EquipmentRow>(sql`SELECT * FROM equipment ORDER BY id DESC`), db.all<MaintenanceRow>(sql`SELECT * FROM maintenance ORDER BY scheduled_date ASC, id ASC`)]);
    return { equipment: eqRows.map(toEquipment), maintenance: maintRows.map(toMaintenance) };
  },
  async saveEquipment({ id, assetCode, type, brand, model, serial, os, location, department, assignedUser, purchaseDate, warrantyUntil, status }, { db, getUser }) {
    requireSignedIn(getUser);
    if (id) {
      const row = await db.first<EquipmentRow>(sql`UPDATE equipment SET asset_code = ${assetCode}, type = ${type}, brand = ${brand}, model = ${model}, serial = ${serial}, os = ${os}, location = ${location}, department = ${department}, assigned_user = ${assignedUser}, purchase_date = ${purchaseDate}, warranty_until = ${warrantyUntil}, status = ${status}, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ${id} RETURNING *`);
      if (!row) throw new NotFound("Ese equipo ya no existe.");
      await logAudit(db, actorFor(getUser), "Inventario", "Editar", `Equipo actualizado: ${assetCode} · ${type} ${brand} ${model} · Estado ${status}${assignedUser ? ` · Asignado a ${assignedUser}` : ""}.`, row.id, assetCode);
      return toEquipment(row);
    }
    const row = await db.first<EquipmentRow>(sql`INSERT INTO equipment (asset_code, type, brand, model, serial, os, location, department, assigned_user, purchase_date, warranty_until, status) VALUES (${assetCode}, ${type}, ${brand}, ${model}, ${serial}, ${os}, ${location}, ${department}, ${assignedUser}, ${purchaseDate}, ${warrantyUntil}, ${status}) RETURNING *`);
    await logAudit(db, actorFor(getUser), "Inventario", "Crear", `Equipo creado: ${assetCode} · ${type} ${brand} ${model} · Estado ${status}${assignedUser ? ` · Asignado a ${assignedUser}` : ""}.`, row!.id, assetCode);
    return toEquipment(row!);
  },
  async listTicketComments(_input, { db, getUser }) {
    requireSignedIn(getUser);
    const rows = await db.all<CommentRow>(sql`SELECT * FROM ticket_comments ORDER BY id DESC`);
    return rows.map(toComment);
  },
  async createTicketComment({ ticketId, author, body, internal }, { db, getUser }) {
    requireSignedIn(getUser);
    const ticket = await db.first<TicketRow>(sql`SELECT * FROM tickets WHERE id = ${ticketId}`);
    if (!ticket) throw new NotFound("Ese ticket ya no existe.");
    const row = await db.first<CommentRow>(sql`INSERT INTO ticket_comments (ticket_id, author, body, internal) VALUES (${ticketId}, ${author}, ${body}, ${internal ? 1 : 0}) RETURNING *`);
    await addHistory(db, ticketId, internal ? "Nota interna" : "Comentario", internal ? `Nota interna de ${author}.` : `Mensaje de ${author}.`, author);
    await addNotification(db, "Comentario nuevo", ticketId, null, `Comentario nuevo en el ticket #${String(ticketId).padStart(3, "0")}`, `${author}: ${body.slice(0, 140)}`);
    await logAudit(db, actorFor(getUser, author), "Tickets", "Crear", `${internal ? "Nota interna" : "Comentario"} en el ticket #${String(ticketId).padStart(3, "0")} por ${author}: ${body.slice(0, 140)}.`, ticketId, ticket.title);
    return toComment(row!);
  },
  async listTicketHistory(_input, { db, getUser }) {
    requireSignedIn(getUser);
    const rows = await db.all<HistoryRow>(sql`SELECT * FROM ticket_history ORDER BY id DESC`);
    return rows.map(toHistory);
  },
  async syncSlaNotifications(_input, { db, getUser }) {
    requireSignedIn(getUser);
    const settings = await db.first<SettingsRow>(sql`SELECT * FROM app_settings WHERE id = 1`);
    const sla = settings ? { Alta: settings.sla_alta, Media: settings.sla_media, Baja: settings.sla_baja } : { Alta: 8, Media: 24, Baja: 48 };
    const tickets = await db.all<TicketRow>(sql`SELECT * FROM tickets WHERE status IN (${"Abierto"}, ${"En curso"}) ORDER BY id DESC`);
    const existing = await db.all<NotificationRow>(sql`SELECT * FROM notifications WHERE type IN (${"Próximo a vencer"}, ${"Vencido"})`);
    const have = new Set(existing.map((n) => `${n.ticket_id}|${n.type}`));
    const nowMs = Date.now();
    const inserts: any[] = [];
    for (const t of tickets) {
      const total = (sla[t.priority as keyof typeof sla] ?? 24) * 3600000;
      const deadline = new Date(t.created_at).getTime() + total;
      const remaining = deadline - nowMs;
      const type = remaining < 0 ? "Vencido" : remaining <= total * 0.25 ? "Próximo a vencer" : null;
      if (type && !have.has(`${t.id}|${type}`)) {
        inserts.push(sql`INSERT INTO notifications (type, ticket_id, maintenance_id, title, detail) VALUES (${type}, ${t.id}, ${null}, ${type === "Vencido" ? `Ticket #${String(t.id).padStart(3, "0")} vencido` : `Ticket #${String(t.id).padStart(3, "0")} próximo a vencer`}, ${t.title})`);
      }
    }
    if (inserts.length) await db.batch(inserts);
    const rows = await db.all<NotificationRow>(sql`SELECT * FROM notifications ORDER BY id DESC`);
    return rows.map(toNotification);
  },
  async markNotifications({ id, all }, { db, getUser }) {
    requireSignedIn(getUser);
    if (all) {
      await db.run(sql`UPDATE notifications SET is_read = 1 WHERE is_read = 0`);
    } else if (id !== null) {
      const row = await db.first<NotificationRow>(sql`UPDATE notifications SET is_read = 1 WHERE id = ${id} RETURNING *`);
      if (!row) throw new NotFound("Esa notificación ya no existe.");
    } else {
      throw new Invalid("Indica una notificación o marca todas como leídas.");
    }
    const rows = await db.all<NotificationRow>(sql`SELECT * FROM notifications ORDER BY id DESC`);
    return rows.map(toNotification);
  },
  async listBackupAudit({ actor, module, actionType, from, to, query }, { db, getUser }) {
    requireOwner(getUser);
    const conditions: any[] = [];
    if (actor) conditions.push(sql`actor = ${actor}`);
    if (module) conditions.push(sql`module = ${module}`);
    if (actionType) conditions.push(sql`action_type = ${actionType}`);
    if (from) conditions.push(sql`substr(created_at, 1, 10) >= ${from}`);
    if (to) conditions.push(sql`substr(created_at, 1, 10) <= ${to}`);
    if (query) conditions.push(sql`(detail LIKE ${`%${query}%`} OR entity_label LIKE ${`%${query}%`} OR actor LIKE ${`%${query}%`})`);
    const [backupRows, auditRows] = await Promise.all([
      db.all<BackupRow>(sql`SELECT * FROM backups ORDER BY id DESC LIMIT 100`),
      conditions.length ? db.all<AuditRow>(sql`SELECT * FROM audit_log WHERE ${sql.join(conditions, sql` AND `)} ORDER BY id DESC LIMIT 500`) : db.all<AuditRow>(sql`SELECT * FROM audit_log ORDER BY id DESC LIMIT 500`),
    ]);
    return { backups: backupRows.map(toBackup), audit: auditRows.map(toAudit) };
  },
  async createMaintenance({ equipmentId, type, technician, scheduledDate, frequency, notes }, { db, getUser }) {
    requireSignedIn(getUser);
    const eq = await db.first<EquipmentRow>(sql`SELECT * FROM equipment WHERE id = ${equipmentId}`);
    if (!eq) throw new NotFound("Ese equipo ya no existe.");
    const row = await db.first<MaintenanceRow>(sql`INSERT INTO maintenance (equipment_id, type, technician, scheduled_date, frequency, status, notes) VALUES (${equipmentId}, ${type}, ${technician}, ${scheduledDate}, ${frequency}, ${"Programado"}, ${notes}) RETURNING *`);
    const createdMaint = toMaintenance(row!);
    await addNotification(db, "Mantenimiento programado", null, createdMaint.id, `${type} programado para ${scheduledDate}`, `${eq.asset_code} · ${technician || "Sin técnico asignado"} · ${frequency}.`);
    await logAudit(db, actorFor(getUser, technician), "Mantenimiento", "Crear", `Mantenimiento programado: ${type} para ${eq.asset_code} el ${scheduledDate} · ${frequency}${technician ? ` · Técnico ${technician}` : ""}.`, createdMaint.id, eq.asset_code);
    return createdMaint;
  },
  async updateMaintenanceStatus({ id, status, equipmentId, type, technician, scheduledDate, frequency, notes }: any, { db, getUser }) {
    requireSignedIn(getUser);
    const before = await db.first<MaintenanceRow>(sql`SELECT * FROM maintenance WHERE id = ${id}`);
    if (!before) throw new NotFound("Ese mantenimiento ya no existe.");
    if (equipmentId !== undefined) {
      const eq = await db.first<EquipmentRow>(sql`SELECT * FROM equipment WHERE id = ${equipmentId}`);
      if (!eq) throw new NotFound("Ese equipo ya no existe.");
      const row = await db.first<MaintenanceRow>(sql`UPDATE maintenance SET equipment_id = ${equipmentId}, type = ${type ?? before.type}, technician = ${technician ?? before.technician}, scheduled_date = ${scheduledDate ?? before.scheduled_date}, frequency = ${frequency ?? before.frequency}, notes = ${notes ?? before.notes}, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ${id} RETURNING *`);
      await logAudit(db, actorFor(getUser, row!.technician), "Mantenimiento", "Editar", `Mantenimiento #${id} actualizado: ${row!.type} el ${row!.scheduled_date}.`, row!.id, row!.type);
      return toMaintenance(row!);
    }
    if (!status) throw new Invalid("Indica el nuevo estado del mantenimiento.");
    const row = await db.first<MaintenanceRow>(sql`UPDATE maintenance SET status = ${status}, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ${id} RETURNING *`);
    if (!row) throw new NotFound("Ese mantenimiento ya no existe.");
    await logAudit(db, actorFor(getUser, row.technician), "Mantenimiento", "Cambiar estado", `Mantenimiento #${id} (${row.type}) cambió de ${before.status} a ${status}.`, row.id, row.type);
    return toMaintenance(row);
  },
  async deleteRecord({ entity, id }: any, { db, getUser }: any) {
    requireSignedIn(getUser);
    if (entity === "ticket") { const before = await db.first<TicketRow>(sql`SELECT * FROM tickets WHERE id = ${id}`); if (!before) throw new NotFound("Ese ticket ya no existe."); await db.batch([sql`DELETE FROM surveys WHERE ticket_id = ${id}`, sql`DELETE FROM ticket_comments WHERE ticket_id = ${id}`, sql`DELETE FROM ticket_history WHERE ticket_id = ${id}`, sql`DELETE FROM notifications WHERE ticket_id = ${id}`, sql`DELETE FROM tickets WHERE id = ${id}`]); await logAudit(db, actorFor(getUser), "Tickets", "Eliminar", `Ticket #${String(id).padStart(3, "0")} eliminado: ${before.title}.`, id, before.title); return { deleted: true }; }
    if (entity === "equipment") { const before = await db.first<EquipmentRow>(sql`SELECT * FROM equipment WHERE id = ${id}`); if (!before) throw new NotFound("Ese equipo ya no existe."); await db.batch([sql`DELETE FROM maintenance WHERE equipment_id = ${id}`, sql`DELETE FROM equipment WHERE id = ${id}`]); await logAudit(db, actorFor(getUser), "Inventario", "Eliminar", `Equipo ${before.asset_code} eliminado.`, id, before.asset_code); return { deleted: true }; }
    if (entity === "user") { const before = await db.first<UserRow>(sql`SELECT * FROM users WHERE id = ${id}`); if (!before) throw new NotFound("Ese usuario ya no existe."); await db.run(sql`DELETE FROM users WHERE id = ${id}`); await logAudit(db, actorFor(getUser), "Usuarios", "Eliminar", `Usuario ${before.name} eliminado.`, id, before.name); return { deleted: true }; }
    if (entity === "maintenance") { const before = await db.first<MaintenanceRow>(sql`SELECT * FROM maintenance WHERE id = ${id}`); if (!before) throw new NotFound("Ese mantenimiento ya no existe."); await db.batch([sql`DELETE FROM notifications WHERE maintenance_id = ${id}`, sql`DELETE FROM maintenance WHERE id = ${id}`]); await logAudit(db, actorFor(getUser), "Mantenimiento", "Eliminar", `Mantenimiento #${id} (${before.type}) eliminado.`, id, before.type); return { deleted: true }; }
    if (entity === "survey") { const before = await db.first<SurveyRow>(sql`SELECT * FROM surveys WHERE id = ${id}`); if (!before) throw new NotFound("Esa encuesta ya no existe."); await db.run(sql`DELETE FROM surveys WHERE id = ${id}`); await logAudit(db, actorFor(getUser), "Encuestas", "Eliminar", `Encuesta #${id} eliminada.`, id, `Encuesta #${id}`); return { deleted: true }; }
    const table = entity === "asset" ? "assets" : entity === "disposal" ? "asset_disposals" : entity === "assignment" ? "assignments" : entity === "minute" ? "minutes" : entity === "audit" ? "audits" : entity === "supplier" ? "suppliers" : entity === "license" ? "licenses" : entity === "knowledge" ? "knowledge_articles" : "findings";
    if (entity === "audit") { const f = await db.first<{ c: number }>(sql`SELECT COUNT(*) AS c FROM findings WHERE audit_id = ${id}`); if ((f?.c ?? 0) > 0) throw new Invalid("Esa auditoría tiene hallazgos. Elimina primero sus hallazgos."); }
    if (entity === "asset") { const d = await db.first<{ c: number }>(sql`SELECT COUNT(*) AS c FROM asset_disposals WHERE asset_id = ${id}`); const a = await db.first<{ c: number }>(sql`SELECT COUNT(*) AS c FROM assignments WHERE asset_id = ${id}`); if ((d?.c ?? 0) > 0 || (a?.c ?? 0) > 0) throw new Invalid("Ese activo tiene bajas o asignaciones. Elimínalas primero."); }
    const row = await db.first<any>(sql`SELECT * FROM ${sql.identifier(table)} WHERE id = ${id}`);
    if (!row) throw new NotFound("Ese registro ya no existe.");
    await db.run(sql`DELETE FROM ${sql.identifier(table)} WHERE id = ${id}`);
    await logAudit(db, actorFor(getUser), "Enterprise", "Eliminar", `Registro ${entity} #${id} eliminado.`, id, String(row.asset_code ?? row.code ?? row.number ?? row.name ?? row.title ?? id));
    return { deleted: true };
  },
  async voteFaqHelpful({ faqId, helpful }, { db, getUser }) {
    requireSignedIn(getUser);
    if (faqId < 1 || faqId > 12) throw new Invalid("Esa pregunta frecuente no existe.");
    const helpfulInc = helpful ? 1 : 0;
    const notHelpfulInc = helpful ? 0 : 1;
    const row = await db.first<FaqVoteRow>(sql`INSERT INTO faq_votes (faq_id, helpful, not_helpful) VALUES (${faqId}, ${helpfulInc}, ${notHelpfulInc}) ON CONFLICT(faq_id) DO UPDATE SET helpful = faq_votes.helpful + excluded.helpful, not_helpful = faq_votes.not_helpful + excluded.not_helpful, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') RETURNING *`);
    await logAudit(db, actorFor(getUser), "Preguntas frecuentes", "Calificar", `Voto en la pregunta frecuente #${faqId}: ${helpful ? "útil" : "no útil"}.`, faqId, `Pregunta #${faqId}`);
    return toFaqVote(row!);
  },
  async getKpiGoal({ month }, { db, getUser }) {
    requireSignedIn(getUser);
    if (!/^\d{4}-\d{2}$/.test(month)) throw new Invalid("El mes debe tener el formato AAAA-MM.");
    const row = await db.first<KpiGoalRow>(sql`SELECT * FROM kpi_goals WHERE month = ${month}`);
    if (row) return toKpiGoal(row);
    return { month, resolvedTarget: 50, slaTarget: 95, satisfactionTarget: 4.5, resolutionTargetHours: 24, updatedAt: new Date().toISOString() };
  },
  async saveKpiGoal({ month, resolvedTarget, slaTarget, satisfactionTarget, resolutionTargetHours }, { db, getUser }) {
    requireOwner(getUser);
    if (!/^\d{4}-\d{2}$/.test(month)) throw new Invalid("El mes debe tener el formato AAAA-MM.");
    const row = await db.first<KpiGoalRow>(sql`INSERT INTO kpi_goals (month, resolved_target, sla_target, satisfaction_target, resolution_target_hours) VALUES (${month}, ${resolvedTarget}, ${slaTarget}, ${satisfactionTarget}, ${resolutionTargetHours}) ON CONFLICT(month) DO UPDATE SET resolved_target = excluded.resolved_target, sla_target = excluded.sla_target, satisfaction_target = excluded.satisfaction_target, resolution_target_hours = excluded.resolution_target_hours, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') RETURNING *`);
    await logAudit(db, actorFor(getUser), "Metas", "Editar", `Metas de ${month} guardadas: ${resolvedTarget} resueltos, SLA ${slaTarget}%, satisfacción ${satisfactionTarget}/5, resolución ${resolutionTargetHours} h.`, null, month);
    return toKpiGoal(row!);
  },
  async manageBackup({ action, payload: inputPayload }, { db, getUser }) {
    requireOwner(getUser);
    const actor = actorFor(getUser);
    if (action === "create") {
    const [tickets, departments, users, surveys, equipment, comments, historyRows, maintenanceRows, settingsRow, notifications, faqVotes, kpiGoals] = await Promise.all([
      db.all<TicketRow>(sql`SELECT * FROM tickets ORDER BY id`),
      db.all<DepartmentRow>(sql`SELECT * FROM departments ORDER BY id`),
      db.all<UserRow>(sql`SELECT * FROM users ORDER BY id`),
      db.all<SurveyRow>(sql`SELECT * FROM surveys ORDER BY id`),
      db.all<EquipmentRow>(sql`SELECT * FROM equipment ORDER BY id`),
      db.all<CommentRow>(sql`SELECT * FROM ticket_comments ORDER BY id`),
      db.all<HistoryRow>(sql`SELECT * FROM ticket_history ORDER BY id`),
      db.all<MaintenanceRow>(sql`SELECT * FROM maintenance ORDER BY id`),
      db.first<SettingsRow>(sql`SELECT * FROM app_settings WHERE id = 1`),
      db.all<NotificationRow>(sql`SELECT * FROM notifications ORDER BY id`),
      db.all<FaqVoteRow>(sql`SELECT * FROM faq_votes ORDER BY faq_id`),
      db.all<KpiGoalRow>(sql`SELECT * FROM kpi_goals ORDER BY month`),
    ]);
    const data = { version: 1, exportedAt: new Date().toISOString(), tickets, departments, users, surveys, equipment, comments, history: historyRows, maintenance: maintenanceRows, settings: settingsRow, notifications, faqVotes, kpiGoals };
    const payload = JSON.stringify(data);
    const sizeBytes = new TextEncoder().encode(payload).length;
    const row = await db.first<BackupRow>(sql`INSERT INTO backups (actor, size_bytes, ticket_count, user_count, equipment_count, maintenance_count, survey_count) VALUES (${actor}, ${sizeBytes}, ${tickets.length}, ${users.length}, ${equipment.length}, ${maintenanceRows.length}, ${surveys.length}) RETURNING *`);
    const backup = toBackup(row!);
    await logAudit(db, actor, "Respaldo", "Respaldar", `Respaldo creado: ${tickets.length} tickets, ${users.length} usuarios, ${equipment.length} equipos, ${maintenanceRows.length} mantenimientos, ${surveys.length} encuestas · ${(sizeBytes / 1024).toFixed(1)} KB.`, backup.id, `Respaldo #${backup.id}`);
    return { backup, payload };
    }
    const payload = inputPayload;
    let data: any;
    try { data = JSON.parse(payload); } catch { throw new Invalid("El archivo no es un respaldo JSON válido."); }
    if (!data || data.version !== 1) throw new Invalid("El archivo no es un respaldo válido de esta mesa de ayuda (falta la versión 1).");
    const required = ["tickets", "departments", "users", "surveys", "equipment", "comments", "history", "maintenance", "settings", "notifications", "faqVotes", "kpiGoals"];
    for (const k of required) if (!Array.isArray(data[k]) && k !== "settings") throw new Invalid(`El respaldo está incompleto: falta ${k}.`);
    if (!data.settings || typeof data.settings !== "object") throw new Invalid("El respaldo está incompleto: falta la configuración.");
    const tickets = asArray(data.tickets); const departments = asArray(data.departments); const users = asArray(data.users);
    const surveys = asArray(data.surveys); const equipment = asArray(data.equipment); const comments = asArray(data.comments);
    const historyRows = asArray(data.history); const maintenanceRows = asArray(data.maintenance); const notifications = asArray(data.notifications);
    const faqVotes = asArray(data.faqVotes); const kpiGoals = asArray(data.kpiGoals); const s = data.settings;
    await db.batch([
      sql`DELETE FROM surveys`, sql`DELETE FROM ticket_comments`, sql`DELETE FROM ticket_history`, sql`DELETE FROM maintenance`, sql`DELETE FROM notifications`, sql`DELETE FROM tickets`, sql`DELETE FROM equipment`, sql`DELETE FROM users`, sql`DELETE FROM departments`, sql`DELETE FROM faq_votes`, sql`DELETE FROM kpi_goals`,
    ]);
    const inserts: any[] = [];
    departments.forEach((r: any) => inserts.push(sql`INSERT INTO departments (id, name, manager, created_at) VALUES (${cleanNumber(r.id)}, ${cleanText(r.name, 100)}, ${cleanText(r.manager, 100)}, ${cleanText(r.created_at, 30) || new Date().toISOString()})`));
    users.forEach((r: any) => inserts.push(sql`INSERT INTO users (id, name, role, department, email, phone, site, equipment, is_technician, specialty, access_role, is_active, created_at, updated_at) VALUES (${cleanNumber(r.id)}, ${cleanText(r.name, 100)}, ${cleanText(r.role, 100)}, ${cleanText(r.department, 100)}, ${cleanText(r.email, 160)}, ${cleanText(r.phone, 60)}, ${cleanText(r.site, 100)}, ${cleanText(r.equipment, 160)}, ${cleanNumber(r.is_technician) ? 1 : 0}, ${cleanText(r.specialty, 50)}, ${cleanText(r.access_role, 30) || "Solicitante"}, ${cleanNumber(r.is_active, 1) ? 1 : 0}, ${cleanText(r.created_at, 30) || new Date().toISOString()}, ${cleanText(r.updated_at, 30) || new Date().toISOString()})`));
    equipment.forEach((r: any) => inserts.push(sql`INSERT INTO equipment (id, asset_code, type, brand, model, serial, os, location, department, assigned_user, purchase_date, warranty_until, status, created_at, updated_at) VALUES (${cleanNumber(r.id)}, ${cleanText(r.asset_code, 40)}, ${cleanText(r.type, 50)}, ${cleanText(r.brand, 80)}, ${cleanText(r.model, 100)}, ${cleanText(r.serial, 100)}, ${cleanText(r.os, 100)}, ${cleanText(r.location, 100)}, ${cleanText(r.department, 100)}, ${cleanText(r.assigned_user, 100)}, ${cleanText(r.purchase_date, 10)}, ${cleanText(r.warranty_until, 10)}, ${cleanText(r.status, 30)}, ${cleanText(r.created_at, 30) || new Date().toISOString()}, ${cleanText(r.updated_at, 30) || new Date().toISOString()})`));
    tickets.forEach((r: any) => inserts.push(sql`INSERT INTO tickets (id, title, description, category, priority, status, requester, department, assignee, created_at, updated_at, closed_at) VALUES (${cleanNumber(r.id)}, ${cleanText(r.title, 160)}, ${cleanText(r.description, 3000)}, ${cleanText(r.category, 50)}, ${cleanText(r.priority, 20)}, ${cleanText(r.status, 20)}, ${cleanText(r.requester, 100)}, ${cleanText(r.department, 100)}, ${cleanText(r.assignee, 100)}, ${cleanText(r.created_at, 30) || new Date().toISOString()}, ${cleanText(r.updated_at, 30) || new Date().toISOString()}, ${r.closed_at ? cleanText(r.closed_at, 30) : null})`));
    surveys.forEach((r: any) => inserts.push(sql`INSERT INTO surveys (id, ticket_id, rating, comment, created_at) VALUES (${cleanNumber(r.id)}, ${cleanNumber(r.ticket_id)}, ${Math.min(5, Math.max(1, cleanNumber(r.rating, 5)))}, ${cleanText(r.comment, 1000)}, ${cleanText(r.created_at, 30) || new Date().toISOString()})`));
    comments.forEach((r: any) => inserts.push(sql`INSERT INTO ticket_comments (id, ticket_id, author, body, internal, created_at) VALUES (${cleanNumber(r.id)}, ${cleanNumber(r.ticket_id)}, ${cleanText(r.author, 100)}, ${cleanText(r.body, 2000)}, ${cleanNumber(r.internal) ? 1 : 0}, ${cleanText(r.created_at, 30) || new Date().toISOString()})`));
    historyRows.forEach((r: any) => inserts.push(sql`INSERT INTO ticket_history (id, ticket_id, kind, detail, author, created_at) VALUES (${cleanNumber(r.id)}, ${cleanNumber(r.ticket_id)}, ${cleanText(r.kind, 100)}, ${cleanText(r.detail, 2000)}, ${cleanText(r.author, 100)}, ${cleanText(r.created_at, 30) || new Date().toISOString()})`));
    maintenanceRows.forEach((r: any) => inserts.push(sql`INSERT INTO maintenance (id, equipment_id, type, technician, scheduled_date, frequency, status, notes, created_at, updated_at) VALUES (${cleanNumber(r.id)}, ${cleanNumber(r.equipment_id)}, ${cleanText(r.type, 100)}, ${cleanText(r.technician, 100)}, ${cleanText(r.scheduled_date, 10)}, ${cleanText(r.frequency, 30)}, ${cleanText(r.status, 30)}, ${cleanText(r.notes, 1000)}, ${cleanText(r.created_at, 30) || new Date().toISOString()}, ${cleanText(r.updated_at, 30) || new Date().toISOString()})`));
    notifications.forEach((r: any) => inserts.push(sql`INSERT INTO notifications (id, type, ticket_id, maintenance_id, title, detail, is_read, created_at) VALUES (${cleanNumber(r.id)}, ${cleanText(r.type, 100)}, ${r.ticket_id == null ? null : cleanNumber(r.ticket_id)}, ${r.maintenance_id == null ? null : cleanNumber(r.maintenance_id)}, ${cleanText(r.title, 200)}, ${cleanText(r.detail, 2000)}, ${cleanNumber(r.is_read) ? 1 : 0}, ${cleanText(r.created_at, 30) || new Date().toISOString()})`));
    faqVotes.forEach((r: any) => inserts.push(sql`INSERT INTO faq_votes (faq_id, helpful, not_helpful, updated_at) VALUES (${cleanNumber(r.faq_id)}, ${cleanNumber(r.helpful)}, ${cleanNumber(r.not_helpful)}, ${cleanText(r.updated_at, 30) || new Date().toISOString()})`));
    kpiGoals.forEach((r: any) => inserts.push(sql`INSERT INTO kpi_goals (month, resolved_target, sla_target, satisfaction_target, resolution_target_hours, updated_at) VALUES (${cleanText(r.month, 7)}, ${cleanNumber(r.resolved_target, 50)}, ${cleanNumber(r.sla_target, 95)}, ${cleanNumber(r.satisfaction_target, 4.5)}, ${cleanNumber(r.resolution_target_hours, 24)}, ${cleanText(r.updated_at, 30) || new Date().toISOString()})`));
    for (let i = 0; i < inserts.length; i += 50) { await db.batch(inserts.slice(i, i + 50)); }
    await db.run(sql`UPDATE app_settings SET company_name = ${cleanText(s.company_name, 120) || "Mesa de Ayuda TI"}, nit = ${cleanText(s.nit, 40)}, slogan = ${cleanText(s.slogan, 200)}, city = ${cleanText(s.city, 100)}, phone = ${cleanText(s.phone, 60)}, email = ${cleanText(s.email, 160)}, address = ${cleanText(s.address, 200)}, primary_color = ${/^#[0-9a-fA-F]{6}$/.test(cleanText(s.primary_color, 20)) ? cleanText(s.primary_color, 20) : "#1638D6"}, hours_start = ${cleanText(s.hours_start, 5) || "08:00"}, hours_end = ${cleanText(s.hours_end, 5) || "18:00"}, work_days = ${cleanText(s.work_days, 100) || "Lunes a viernes"}, active_categories = ${typeof s.active_categories === "string" ? s.active_categories : JSON.stringify(asArray(s.active_categories).map((x: any) => String(x)).slice(0, 20))}, sla_alta = ${cleanNumber(s.sla_alta, 8)}, sla_media = ${cleanNumber(s.sla_media, 24)}, sla_baja = ${cleanNumber(s.sla_baja, 48)}, welcome_message = ${cleanText(s.welcome_message, 500)}, closing_message = ${cleanText(s.closing_message, 500)}, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = 1`);
    const sizeBytes = new TextEncoder().encode(payload).length;
    const row = await db.first<BackupRow>(sql`INSERT INTO backups (actor, size_bytes, ticket_count, user_count, equipment_count, maintenance_count, survey_count) VALUES (${actor}, ${sizeBytes}, ${tickets.length}, ${users.length}, ${equipment.length}, ${maintenanceRows.length}, ${surveys.length}) RETURNING *`);
    const backup = toBackup(row!);
    await logAudit(db, actor, "Respaldo", "Restaurar", `Restauración desde respaldo: ${tickets.length} tickets, ${users.length} usuarios, ${equipment.length} equipos, ${maintenanceRows.length} mantenimientos, ${surveys.length} encuestas. Todos los datos anteriores fueron reemplazados.`, backup.id, `Respaldo #${backup.id}`);
    return { backup, payload };
  },
  async listEnterprise(_input, { db, getUser }) {
    requireSignedIn(getUser);
    const [a, d, asg, m, au, f, sup, lic, kb] = await Promise.all([
      db.all<any>(sql`SELECT * FROM assets ORDER BY asset_code`),
      db.all<any>(sql`SELECT * FROM asset_disposals ORDER BY id DESC`),
      db.all<any>(sql`SELECT * FROM assignments ORDER BY id DESC`),
      db.all<any>(sql`SELECT * FROM minutes ORDER BY id DESC`),
      db.all<any>(sql`SELECT * FROM audits ORDER BY id DESC`),
      db.all<any>(sql`SELECT * FROM findings ORDER BY id DESC`),
      db.all<any>(sql`SELECT * FROM suppliers ORDER BY name`),
      db.all<any>(sql`SELECT * FROM licenses ORDER BY end_date`),
      db.all<any>(sql`SELECT * FROM knowledge_articles ORDER BY id DESC`),
    ]);
    return {
      assets: a.map((r: any): Asset => ({ id: r.id, assetCode: r.asset_code, type: r.type, brand: r.brand, model: r.model, serial: r.serial, status: r.status, location: r.location, responsible: r.responsible, department: r.department, purchaseValue: r.purchase_value, purchaseDate: r.purchase_date, usefulLifeYears: r.useful_life_years, createdAt: r.created_at, updatedAt: r.updated_at })),
      disposals: d.map((r: any): AssetDisposal => ({ id: r.id, assetId: r.asset_id, assetCode: r.asset_code, reason: r.reason, disposalDate: r.disposal_date, authorizedBy: r.authorized_by, minuteNumber: r.minute_number, notes: r.notes, createdAt: r.created_at })),
      assignments: asg.map((r: any): Assignment => ({ id: r.id, assetId: r.asset_id, assetCode: r.asset_code, deliveredTo: r.delivered_to, deliveredBy: r.delivered_by, deliveredDate: r.delivered_date, returnDate: r.return_date, conditionOnDelivery: r.condition_on_delivery, conditionOnReturn: r.condition_on_return, status: r.status, notes: r.notes, createdAt: r.created_at })),
      minutes: m.map((r: any): Minute => ({ id: r.id, number: r.number, type: r.type, title: r.title, date: r.date, participants: r.participants, content: r.content, status: r.status, relatedCode: r.related_code, createdAt: r.created_at })),
      audits: au.map((r: any): Audit => ({ id: r.id, code: r.code, scope: r.scope, auditor: r.auditor, startDate: r.start_date, endDate: r.end_date, status: r.status, rating: r.rating, createdAt: r.created_at })),
      findings: f.map((r: any): Finding => ({ id: r.id, code: r.code, auditId: r.audit_id, severity: r.severity, category: r.category, evidence: r.evidence, rootCause: r.root_cause, correctiveAction: r.corrective_action, responsible: r.responsible, dueDate: r.due_date, status: r.status, createdAt: r.created_at })),
      suppliers: sup.map((r: any): Supplier => ({ id: r.id, name: r.name, contact: r.contact, email: r.email, phone: r.phone, service: r.service, status: r.status, createdAt: r.created_at })),
      licenses: lic.map((r: any): LicenseContract => ({ id: r.id, name: r.name, supplierId: r.supplier_id, supplierName: r.supplier_name, seats: r.seats, cost: r.cost, startDate: r.start_date, endDate: r.end_date, status: r.status, notes: r.notes, createdAt: r.created_at })),
      knowledge: kb.map((r: any): KnowledgeArticle => ({ id: r.id, title: r.title, category: r.category, excerpt: r.excerpt, body: r.body, status: r.status, createdAt: r.created_at })),
    };
  },
  async saveEnterprise(input: any, { db, getUser }: any) {
    requireSignedIn(getUser);
    const v = (x: any, d: any = "") => x ?? d;
    if (input.action === "updateStatus") {
      if (!input.id || !input.status) throw new Invalid("Indica el registro y el nuevo estado.");
      if (input.entity === "asset") { const r = await db.first<any>(sql`UPDATE assets SET status = ${input.status}, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ${input.id} RETURNING *`); if (!r) throw new NotFound("Ese activo ya no existe."); return { id: r.id, assetCode: r.asset_code, type: r.type, brand: r.brand, model: r.model, serial: r.serial, status: r.status, location: r.location, responsible: r.responsible, department: r.department, purchaseValue: r.purchase_value, purchaseDate: r.purchase_date, usefulLifeYears: r.useful_life_years, createdAt: r.created_at, updatedAt: r.updated_at }; }
      if (input.entity === "assignment") { const r = await db.first<any>(sql`UPDATE assignments SET status = ${input.status}, condition_on_return = ${v(input.conditionOnReturn, "")}, return_date = ${v(input.returnDate, "")} WHERE id = ${input.id} RETURNING *`); if (!r) throw new NotFound("Esa asignación ya no existe."); return { id: r.id, assetId: r.asset_id, assetCode: r.asset_code, deliveredTo: r.delivered_to, deliveredBy: r.delivered_by, deliveredDate: r.delivered_date, returnDate: r.return_date, conditionOnDelivery: r.condition_on_delivery, conditionOnReturn: r.condition_on_return, status: r.status, notes: r.notes, createdAt: r.created_at }; }
      if (input.entity === "minute") { const r = await db.first<any>(sql`UPDATE minutes SET status = ${input.status} WHERE id = ${input.id} RETURNING *`); if (!r) throw new NotFound("Esa acta ya no existe."); return { id: r.id, number: r.number, type: r.type, title: r.title, date: r.date, participants: r.participants, content: r.content, status: r.status, relatedCode: r.related_code, createdAt: r.created_at }; }
      if (input.entity === "audit") { const r = await db.first<any>(sql`UPDATE audits SET status = ${input.status} WHERE id = ${input.id} RETURNING *`); if (!r) throw new NotFound("Esa auditoría ya no existe."); return { id: r.id, code: r.code, scope: r.scope, auditor: r.auditor, startDate: r.start_date, endDate: r.end_date, status: r.status, rating: r.rating, createdAt: r.created_at }; }
      if (input.entity === "finding") { const r = await db.first<any>(sql`UPDATE findings SET status = ${input.status} WHERE id = ${input.id} RETURNING *`); if (!r) throw new NotFound("Ese hallazgo ya no existe."); return { id: r.id, code: r.code, auditId: r.audit_id, severity: r.severity, category: r.category, evidence: r.evidence, rootCause: r.root_cause, correctiveAction: r.corrective_action, responsible: r.responsible, dueDate: r.due_date, status: r.status, createdAt: r.created_at }; }
      if (input.entity === "supplier") { const r = await db.first<any>(sql`UPDATE suppliers SET status = ${input.status} WHERE id = ${input.id} RETURNING *`); if (!r) throw new NotFound("Ese proveedor ya no existe."); return { id: r.id, name: r.name, contact: r.contact, email: r.email, phone: r.phone, service: r.service, status: r.status, createdAt: r.created_at }; }
      if (input.entity === "license") { const r = await db.first<any>(sql`UPDATE licenses SET status = ${input.status} WHERE id = ${input.id} RETURNING *`); if (!r) throw new NotFound("Esa licencia ya no existe."); return { id: r.id, name: r.name, supplierId: r.supplier_id, supplierName: r.supplier_name, seats: r.seats, cost: r.cost, startDate: r.start_date, endDate: r.end_date, status: r.status, notes: r.notes, createdAt: r.created_at }; }
      if (input.entity === "knowledge") { const r = await db.first<any>(sql`UPDATE knowledge_articles SET status = ${input.status} WHERE id = ${input.id} RETURNING *`); if (!r) throw new NotFound("Ese artículo ya no existe."); return { id: r.id, title: r.title, category: r.category, excerpt: r.excerpt, body: r.body, status: r.status, createdAt: r.created_at }; }
      throw new Invalid("Ese tipo no admite cambio de estado.");
    }
    if (input.action === "update") {
      if (!input.id) throw new Invalid("Indica el registro que quieres editar.");
      if (input.entity === "asset") { const r = await db.first<any>(sql`UPDATE assets SET asset_code = ${v(input.assetCode)}, type = ${v(input.type, "Portátil")}, brand = ${v(input.brand)}, model = ${v(input.model)}, serial = ${v(input.serial)}, status = ${v(input.status, "Activo")}, location = ${v(input.location)}, responsible = ${v(input.responsible)}, department = ${v(input.department, "Sistemas")}, purchase_value = ${input.purchaseValue ?? 0}, purchase_date = ${v(input.purchaseDate)}, useful_life_years = ${input.usefulLifeYears ?? 5}, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ${input.id} RETURNING *`); if (!r) throw new NotFound("Ese activo ya no existe."); return { id: r.id, assetCode: r.asset_code, type: r.type, brand: r.brand, model: r.model, serial: r.serial, status: r.status, location: r.location, responsible: r.responsible, department: r.department, purchaseValue: r.purchase_value, purchaseDate: r.purchase_date, usefulLifeYears: r.useful_life_years, createdAt: r.created_at, updatedAt: r.updated_at }; }
      if (input.entity === "disposal") { const r = await db.first<any>(sql`UPDATE asset_disposals SET asset_id = ${input.assetId}, reason = ${v(input.reason, "Obsolescencia")}, disposal_date = ${v(input.disposalDate)}, authorized_by = ${v(input.authorizedBy)}, minute_number = ${v(input.minuteNumber)}, notes = ${v(input.notes)} WHERE id = ${input.id} RETURNING *`); if (!r) throw new NotFound("Esa baja ya no existe."); return { id: r.id, assetId: r.asset_id, assetCode: r.asset_code, reason: r.reason, disposalDate: r.disposal_date, authorizedBy: r.authorized_by, minuteNumber: r.minute_number, notes: r.notes, createdAt: r.created_at }; }
      if (input.entity === "assignment") { const r = await db.first<any>(sql`UPDATE assignments SET asset_id = ${input.assetId}, delivered_to = ${v(input.deliveredTo)}, delivered_by = ${v(input.deliveredBy)}, delivered_date = ${v(input.deliveredDate)}, condition_on_delivery = ${v(input.conditionOnDelivery, "Bueno")}, notes = ${v(input.notes)} WHERE id = ${input.id} RETURNING *`); if (!r) throw new NotFound("Esa asignación ya no existe."); return { id: r.id, assetId: r.asset_id, assetCode: r.asset_code, deliveredTo: r.delivered_to, deliveredBy: r.delivered_by, deliveredDate: r.delivered_date, returnDate: r.return_date, conditionOnDelivery: r.condition_on_delivery, conditionOnReturn: r.condition_on_return, status: r.status, notes: r.notes, createdAt: r.created_at }; }
      if (input.entity === "minute") { const r = await db.first<any>(sql`UPDATE minutes SET number = ${v(input.number)}, type = ${v(input.type, "Entrega de equipo")}, title = ${v(input.title)}, date = ${v(input.date)}, participants = ${v(input.participants)}, content = ${v(input.content)}, status = ${v(input.status, "Pendiente")}, related_code = ${v(input.relatedCode)} WHERE id = ${input.id} RETURNING *`); if (!r) throw new NotFound("Esa acta ya no existe."); return { id: r.id, number: r.number, type: r.type, title: r.title, date: r.date, participants: r.participants, content: r.content, status: r.status, relatedCode: r.related_code, createdAt: r.created_at }; }
      if (input.entity === "audit") { const r = await db.first<any>(sql`UPDATE audits SET code = ${v(input.code)}, scope = ${v(input.scope)}, auditor = ${v(input.auditor)}, start_date = ${v(input.startDate)}, end_date = ${v(input.endDate)}, rating = ${v(input.rating)} WHERE id = ${input.id} RETURNING *`); if (!r) throw new NotFound("Esa auditoría ya no existe."); return { id: r.id, code: r.code, scope: r.scope, auditor: r.auditor, startDate: r.start_date, endDate: r.end_date, status: r.status, rating: r.rating, createdAt: r.created_at }; }
      if (input.entity === "finding") { const r = await db.first<any>(sql`UPDATE findings SET code = ${v(input.code)}, audit_id = ${input.auditId}, severity = ${v(input.severity, "Media")}, category = ${v(input.category)}, evidence = ${v(input.evidence)}, root_cause = ${v(input.rootCause)}, corrective_action = ${v(input.correctiveAction)}, responsible = ${v(input.responsible)}, due_date = ${v(input.dueDate)} WHERE id = ${input.id} RETURNING *`); if (!r) throw new NotFound("Ese hallazgo ya no existe."); return { id: r.id, code: r.code, auditId: r.audit_id, severity: r.severity, category: r.category, evidence: r.evidence, rootCause: r.root_cause, correctiveAction: r.corrective_action, responsible: r.responsible, dueDate: r.due_date, status: r.status, createdAt: r.created_at }; }
      if (input.entity === "supplier") { const r = await db.first<any>(sql`UPDATE suppliers SET name = ${v(input.name)}, contact = ${v(input.contact)}, email = ${v(input.email)}, phone = ${v(input.phone)}, service = ${v(input.service)}, status = ${v(input.status, "Activo")} WHERE id = ${input.id} RETURNING *`); if (!r) throw new NotFound("Ese proveedor ya no existe."); return { id: r.id, name: r.name, contact: r.contact, email: r.email, phone: r.phone, service: r.service, status: r.status, createdAt: r.created_at }; }
      if (input.entity === "license") { const r = await db.first<any>(sql`UPDATE licenses SET name = ${v(input.name)}, supplier_id = ${input.supplierId ?? 0}, supplier_name = ${v(input.supplierName)}, seats = ${input.seats ?? 1}, cost = ${input.cost ?? 0}, start_date = ${v(input.startDate)}, end_date = ${v(input.endDate)}, status = ${v(input.status, "Vigente")}, notes = ${v(input.notes)} WHERE id = ${input.id} RETURNING *`); if (!r) throw new NotFound("Esa licencia ya no existe."); return { id: r.id, name: r.name, supplierId: r.supplier_id, supplierName: r.supplier_name, seats: r.seats, cost: r.cost, startDate: r.start_date, endDate: r.end_date, status: r.status, notes: r.notes, createdAt: r.created_at }; }
      if (input.entity === "knowledge") { const r = await db.first<any>(sql`UPDATE knowledge_articles SET title = ${v(input.title)}, category = ${v(input.category, "General")}, excerpt = ${v(input.excerpt)}, body = ${v(input.body)}, status = ${v(input.status, "Publicado")} WHERE id = ${input.id} RETURNING *`); if (!r) throw new NotFound("Ese artículo ya no existe."); return { id: r.id, title: r.title, category: r.category, excerpt: r.excerpt, body: r.body, status: r.status, createdAt: r.created_at }; }
      throw new Invalid("Tipo de registro no válido.");
    }
    if (input.entity === "asset") { if (!input.assetCode) throw new Invalid("El código del activo es obligatorio."); const r = await db.first<any>(sql`INSERT INTO assets (asset_code, type, brand, model, serial, status, location, responsible, department, purchase_value, purchase_date, useful_life_years) VALUES (${input.assetCode}, ${v(input.type, "Portátil")}, ${v(input.brand)}, ${v(input.model)}, ${v(input.serial)}, ${v(input.status, "Activo")}, ${v(input.location)}, ${v(input.responsible)}, ${v(input.department, "Sistemas")}, ${input.purchaseValue ?? 0}, ${v(input.purchaseDate)}, ${input.usefulLifeYears ?? 5}) RETURNING *`); return { id: r!.id, assetCode: r!.asset_code, type: r!.type, brand: r!.brand, model: r!.model, serial: r!.serial, status: r!.status, location: r!.location, responsible: r!.responsible, department: r!.department, purchaseValue: r!.purchase_value, purchaseDate: r!.purchase_date, usefulLifeYears: r!.useful_life_years, createdAt: r!.created_at, updatedAt: r!.updated_at }; }
    if (input.entity === "disposal") { const a = await db.first<any>(sql`SELECT * FROM assets WHERE id = ${input.assetId}`); if (!a) throw new NotFound("Ese activo ya no existe."); const r = await db.first<any>(sql`INSERT INTO asset_disposals (asset_id, asset_code, reason, disposal_date, authorized_by, minute_number, notes) VALUES (${input.assetId}, ${a.asset_code}, ${v(input.reason, "Obsolescencia")}, ${v(input.disposalDate)}, ${v(input.authorizedBy)}, ${v(input.minuteNumber)}, ${v(input.notes)}) RETURNING *`); await db.run(sql`UPDATE assets SET status = ${"Dado de Baja"} WHERE id = ${input.assetId}`); return { id: r!.id, assetId: r!.asset_id, assetCode: r!.asset_code, reason: r!.reason, disposalDate: r!.disposal_date, authorizedBy: r!.authorized_by, minuteNumber: r!.minute_number, notes: r!.notes, createdAt: r!.created_at }; }
    if (input.entity === "assignment") { const a = await db.first<any>(sql`SELECT * FROM assets WHERE id = ${input.assetId}`); if (!a) throw new NotFound("Ese activo ya no existe."); const r = await db.first<any>(sql`INSERT INTO assignments (asset_id, asset_code, delivered_to, delivered_by, delivered_date, condition_on_delivery, status, notes) VALUES (${input.assetId}, ${a.asset_code}, ${v(input.deliveredTo)}, ${v(input.deliveredBy)}, ${v(input.deliveredDate)}, ${v(input.conditionOnDelivery, "Bueno")}, ${"Entregado"}, ${v(input.notes)}) RETURNING *`); await db.run(sql`UPDATE assets SET responsible = ${v(input.deliveredTo)}, status = ${"Activo"} WHERE id = ${input.assetId}`); return { id: r!.id, assetId: r!.asset_id, assetCode: r!.asset_code, deliveredTo: r!.delivered_to, deliveredBy: r!.delivered_by, deliveredDate: r!.delivered_date, returnDate: r!.return_date, conditionOnDelivery: r!.condition_on_delivery, conditionOnReturn: r!.condition_on_return, status: r!.status, notes: r!.notes, createdAt: r!.created_at }; }
    if (input.entity === "minute") { const r = await db.first<any>(sql`INSERT INTO minutes (number, type, title, date, participants, content, status, related_code) VALUES (${v(input.number)}, ${v(input.type, "Entrega de equipo")}, ${v(input.title)}, ${v(input.date)}, ${v(input.participants)}, ${v(input.content)}, ${v(input.status, "Pendiente")}, ${v(input.relatedCode)}) RETURNING *`); return { id: r!.id, number: r!.number, type: r!.type, title: r!.title, date: r!.date, participants: r!.participants, content: r!.content, status: r!.status, relatedCode: r!.related_code, createdAt: r!.created_at }; }
    if (input.entity === "audit") { const r = await db.first<any>(sql`INSERT INTO audits (code, scope, auditor, start_date, end_date, status, rating) VALUES (${v(input.code)}, ${v(input.scope)}, ${v(input.auditor)}, ${v(input.startDate)}, ${v(input.endDate)}, ${"Programada"}, ${v(input.rating)}) RETURNING *`); return { id: r!.id, code: r!.code, scope: r!.scope, auditor: r!.auditor, startDate: r!.start_date, endDate: r!.end_date, status: r!.status, rating: r!.rating, createdAt: r!.created_at }; }
    if (input.entity === "finding") { const a = await db.first<any>(sql`SELECT * FROM audits WHERE id = ${input.auditId}`); if (!a) throw new NotFound("Esa auditoría ya no existe."); const r = await db.first<any>(sql`INSERT INTO findings (code, audit_id, severity, category, evidence, root_cause, corrective_action, responsible, due_date, status) VALUES (${v(input.code)}, ${input.auditId}, ${v(input.severity, "Media")}, ${v(input.category)}, ${v(input.evidence)}, ${v(input.rootCause)}, ${v(input.correctiveAction)}, ${v(input.responsible)}, ${v(input.dueDate)}, ${"Abierto"}) RETURNING *`); return { id: r!.id, code: r!.code, auditId: r!.audit_id, severity: r!.severity, category: r!.category, evidence: r!.evidence, rootCause: r!.root_cause, correctiveAction: r!.corrective_action, responsible: r!.responsible, dueDate: r!.due_date, status: r!.status, createdAt: r!.created_at }; }
    if (input.entity === "supplier") { if (!input.name) throw new Invalid("El nombre del proveedor es obligatorio."); const r = await db.first<any>(sql`INSERT INTO suppliers (name, contact, email, phone, service, status) VALUES (${input.name}, ${v(input.contact)}, ${v(input.email)}, ${v(input.phone)}, ${v(input.service)}, ${v(input.status, "Activo")}) RETURNING *`); return { id: r!.id, name: r!.name, contact: r!.contact, email: r!.email, phone: r!.phone, service: r!.service, status: r!.status, createdAt: r!.created_at }; }
    if (input.entity === "license") { if (!input.name) throw new Invalid("El nombre de la licencia es obligatorio."); const r = await db.first<any>(sql`INSERT INTO licenses (name, supplier_id, supplier_name, seats, cost, start_date, end_date, status, notes) VALUES (${input.name}, ${input.supplierId ?? 0}, ${v(input.supplierName)}, ${input.seats ?? 1}, ${input.cost ?? 0}, ${v(input.startDate)}, ${v(input.endDate)}, ${v(input.status, "Vigente")}, ${v(input.notes)}) RETURNING *`); return { id: r!.id, name: r!.name, supplierId: r!.supplier_id, supplierName: r!.supplier_name, seats: r!.seats, cost: r!.cost, startDate: r!.start_date, endDate: r!.end_date, status: r!.status, notes: r!.notes, createdAt: r!.created_at }; }
    if (input.entity === "knowledge") { if (!input.title) throw new Invalid("El título del artículo es obligatorio."); const r = await db.first<any>(sql`INSERT INTO knowledge_articles (title, category, excerpt, body, status) VALUES (${input.title}, ${v(input.category, "General")}, ${v(input.excerpt)}, ${v(input.body)}, ${v(input.status, "Publicado")}) RETURNING *`); return { id: r!.id, title: r!.title, category: r!.category, excerpt: r!.excerpt, body: r!.body, status: r!.status, createdAt: r!.created_at }; }
    throw new Invalid("Tipo de registro no válido.");
  },










});
