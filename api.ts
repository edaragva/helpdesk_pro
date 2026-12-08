import { z } from "zod";
import { defineApi, mutation, query } from "@app/sdk";
import type { BlobUploadGrant } from "@app/blobs";
import { accessRoles, assetStatuses, assignmentStatuses, auditStatuses, categories, departments, disposalReasons, equipmentStatuses, equipmentTypes, findingSeverities, findingStatuses, maintenanceFrequencies, maintenanceStatuses, maintenanceTypes, minuteStatuses, minuteTypes, priorities, specialties, statuses } from "./shared";

export type Ticket = {
  id: number;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  requester: string;
  department: string;
  assignee: string;
  createdAt: string;
  updatedAt: string;
  closedAt: string | null;
};

export type Department = { id: number; name: string; manager: string; createdAt: string };
export type AppUser = {
  id: number; name: string; role: string; department: string; email: string;
  phone: string; site: string; equipment: string; isTechnician: boolean; specialty: string;
  accessRole: string; isActive: boolean; createdAt: string; updatedAt: string;
};
export type Survey = { id: number; ticketId: number; rating: number; comment: string; createdAt: string };
export type Equipment = {
  id: number; assetCode: string; type: string; brand: string; model: string; serial: string;
  os: string; location: string; department: string; assignedUser: string;
  purchaseDate: string; warrantyUntil: string; status: string; createdAt: string; updatedAt: string;
};
export type TicketComment = { id: number; ticketId: number; author: string; body: string; internal: boolean; createdAt: string };
export type TicketHistory = { id: number; ticketId: number; kind: string; detail: string; author: string; createdAt: string };
export type Maintenance = {
  id: number; equipmentId: number; type: string; technician: string;
  scheduledDate: string; frequency: string; status: string; notes: string;
  createdAt: string; updatedAt: string;
};
export type Settings = {
  id: number; companyName: string; nit: string; slogan: string; city: string; phone: string; email: string;
  address: string; primaryColor: string; logoKey: string; logoUrl: string | null;
  hoursStart: string; hoursEnd: string; workDays: string; activeCategories: string[];
  slaAlta: number; slaMedia: number; slaBaja: number;
  welcomeMessage: string; closingMessage: string; updatedAt: string;
};
export type Viewer = { isOwner: boolean; signedIn: boolean };
export type Notification = {
  id: number; type: string; ticketId: number | null; maintenanceId: number | null;
  title: string; detail: string; isRead: boolean; createdAt: string;
};
export type FaqVote = { faqId: number; helpful: number; notHelpful: number; updatedAt: string };
export type KpiGoal = { month: string; resolvedTarget: number; slaTarget: number; satisfactionTarget: number; resolutionTargetHours: number; updatedAt: string };
export type AuditEntry = { id: number; createdAt: string; actor: string; module: string; actionType: string; detail: string; entityId: number | null; entityLabel: string };
export type BackupRecord = { id: number; createdAt: string; actor: string; sizeBytes: number; ticketCount: number; userCount: number; equipmentCount: number; maintenanceCount: number; surveyCount: number };
export type BackupExport = { backup: BackupRecord; payload: string };
export type Asset = { id: number; assetCode: string; type: string; brand: string; model: string; serial: string; status: string; location: string; responsible: string; department: string; purchaseValue: number; purchaseDate: string; usefulLifeYears: number; createdAt: string; updatedAt: string };
export type AssetDisposal = { id: number; assetId: number; assetCode: string; reason: string; disposalDate: string; authorizedBy: string; minuteNumber: string; notes: string; createdAt: string };
export type Assignment = { id: number; assetId: number; assetCode: string; deliveredTo: string; deliveredBy: string; deliveredDate: string; returnDate: string; conditionOnDelivery: string; conditionOnReturn: string; status: string; notes: string; createdAt: string };
export type Minute = { id: number; number: string; type: string; title: string; date: string; participants: string; content: string; status: string; relatedCode: string; createdAt: string };
export type Audit = { id: number; code: string; scope: string; auditor: string; startDate: string; endDate: string; status: string; rating: string; createdAt: string };
export type Finding = { id: number; code: string; auditId: number; severity: string; category: string; evidence: string; rootCause: string; correctiveAction: string; responsible: string; dueDate: string; status: string; createdAt: string };
export type Supplier = { id: number; name: string; contact: string; email: string; phone: string; service: string; status: string; createdAt: string };
export type LicenseContract = { id: number; name: string; supplierId: number; supplierName: string; seats: number; cost: number; startDate: string; endDate: string; status: string; notes: string; createdAt: string };
export type KnowledgeArticle = { id: number; title: string; category: string; excerpt: string; body: string; status: string; createdAt: string };


const userInput = z.object({
  name: z.string().trim().min(1).max(100).describe("Full name of the user"),
  role: z.string().trim().min(1).max(100).describe("Job title or role"),
  department: z.enum(departments).describe("Department of the user"),
  email: z.string().trim().min(1).max(160).describe("Work email"),
  phone: z.string().trim().max(60).describe("Phone number"),
  site: z.string().trim().max(100).describe("Office or site"),
  equipment: z.string().trim().max(160).describe("Assigned equipment"),
  isTechnician: z.boolean().describe("Whether this user is an IT technician"),
  specialty: z.enum(specialties).describe("Technician specialty, General when none applies"),
});

const equipmentInput = z.object({
  assetCode: z.string().trim().min(1).max(40).describe("Asset code, for example EQ-001"),
  type: z.enum(equipmentTypes).describe("Equipment type"),
  brand: z.string().trim().max(80).describe("Brand"),
  model: z.string().trim().max(100).describe("Model"),
  serial: z.string().trim().max(100).describe("Serial number"),
  os: z.string().trim().max(100).describe("Operating system"),
  location: z.string().trim().max(100).describe("Location or office"),
  department: z.enum(departments).describe("Department that uses the equipment"),
  assignedUser: z.string().trim().max(100).describe("Assigned user name, empty when unassigned"),
  purchaseDate: z.string().trim().max(10).describe("Purchase date YYYY-MM-DD"),
  warrantyUntil: z.string().trim().max(10).describe("Warranty end date YYYY-MM-DD"),
  status: z.enum(equipmentStatuses).describe("Equipment status"),
});

const settingsInput = z.object({
  companyName: z.string().trim().min(1).max(120).describe("Company name shown in the header"),
  nit: z.string().trim().max(40).describe("Company tax id"),
  slogan: z.string().trim().max(200).describe("Company slogan"),
  city: z.string().trim().max(100).describe("Company city"),
  phone: z.string().trim().max(60).describe("Company phone"),
  email: z.string().trim().max(160).describe("Company email"),
  address: z.string().trim().max(200).describe("Company address"),
  primaryColor: z.string().trim().min(1).max(20).describe("Primary color in hex, for example #1638D6"),
  hoursStart: z.string().trim().min(1).max(5).describe("Support hours start HH:MM"),
  hoursEnd: z.string().trim().min(1).max(5).describe("Support hours end HH:MM"),
  workDays: z.string().trim().min(1).max(100).describe("Working days, for example Lunes a viernes"),
  activeCategories: z.array(z.enum(categories)).min(1).describe("Ticket categories available when opening a ticket"),
  slaAlta: z.number().int().min(1).max(720).describe("SLA hours for Alta priority"),
  slaMedia: z.number().int().min(1).max(720).describe("SLA hours for Media priority"),
  slaBaja: z.number().int().min(1).max(720).describe("SLA hours for Baja priority"),
  welcomeMessage: z.string().trim().min(1).max(500).describe("Automatic welcome message shown when opening a ticket"),
  closingMessage: z.string().trim().min(1).max(500).describe("Automatic closing message shown for resolved tickets"),
});

export const api = defineApi({
  manageThemePreference: mutation({
    description: "Get or save the light or dark theme preference; when theme is provided it is saved so it stays after reload.",
    exposeToAgent: false,
    input: z.object({
      theme: z.enum(["claro", "oscuro"]).nullable().describe("Theme to save, or null to only read the saved theme"),
    }),
  }).returns<{ theme: string }>(),
  getSettings: query({
    description: "Get the company and help desk settings. The app opens directly, without a login screen.",
    exposeToAgent: true,
  }).returns<{ settings: Settings; viewer: Viewer }>(),
  updateSettings: mutation({
    description: "Update the company and help desk settings.",
    exposeToAgent: true,
    input: settingsInput,
  }).returns<Settings>(),
  updateUserAccess: mutation({
    description: "Change a user's access role and active state.",
    exposeToAgent: true,
    input: z.object({
      id: z.number().int().describe("User id"),
      accessRole: z.enum(accessRoles).describe("Access role for the user"),
      isActive: z.boolean().describe("Whether the user account is active"),
    }),
  }).returns<AppUser>(),
  requestLogoUpload: mutation({
    description: "Request an upload grant for the company logo.",
    exposeToAgent: false,
    input: z.object({
      size: z.number().int().min(1).max(8 * 1024 * 1024).describe("Logo file size in bytes"),
      contentType: z.string().min(1).max(100).describe("Logo image content type"),
    }),
  }).returns<BlobUploadGrant>(),
  finalizeLogoUpload: mutation({
    description: "Finish a company logo upload and save it as the company logo.",
    exposeToAgent: false,
    input: z.object({
      receipt: z.object({ token: z.string().min(1).max(6000) }).describe("Upload receipt returned by the browser upload"),
    }),
  }).returns<Settings>(),
  listTickets: query({
    description: "List all IT help desk tickets, newest first.",
    exposeToAgent: true,
  }).returns<Ticket[]>(),
  createTicket: mutation({
    description: "Open a new IT help desk ticket.",
    exposeToAgent: true,
    input: z.object({
      title: z.string().trim().min(1).max(160).describe("Short title of the IT problem"),
      description: z.string().trim().min(1).max(3000).describe("What is happening and where"),
      category: z.enum(categories).describe("Ticket category"),
      priority: z.enum(priorities).describe("Ticket priority"),
      requester: z.string().trim().min(1).max(100).describe("Name of the person requesting help"),
      department: z.string().trim().min(1).max(100).describe("Area or department of the requester"),
      assignee: z.string().trim().max(100).describe("Assigned technician name, empty when unassigned"),
    }),
  }).returns<Ticket>(),
  updateTicket: mutation({
    description: "Change a ticket: its title, description, category, priority, requester, department, status, assignee, or several at once.",
    exposeToAgent: true,
    input: z.object({
      id: z.number().int().describe("Ticket id"),
      title: z.string().trim().min(1).max(160).optional().describe("Ticket title"),
      description: z.string().trim().min(1).max(3000).optional().describe("Ticket description"),
      category: z.enum(categories).optional().describe("Ticket category"),
      priority: z.enum(priorities).optional().describe("Ticket priority"),
      requester: z.string().trim().min(1).max(100).optional().describe("Requester name"),
      department: z.string().trim().min(1).max(100).optional().describe("Requester department"),
      status: z.enum(statuses).optional().describe("New ticket status"),
      assignee: z.string().trim().max(100).optional().describe("Assigned technician name, empty to unassign"),
    }),
  }).returns<Ticket>(),
  deleteRecord: mutation({
    description: "Delete one record: ticket with its surveys, messages and history, equipment with its maintenance, user, maintenance, survey, asset, disposal, assignment, minute, audit or finding.",
    exposeToAgent: true,
    input: z.object({
      entity: z.enum(["ticket", "equipment", "user", "maintenance", "survey", "asset", "disposal", "assignment", "minute", "audit", "finding", "supplier", "license", "knowledge"]).describe("Record type"),
      id: z.number().int().describe("Record id"),
    }),
  }).returns<{ deleted: boolean }>(),
  listUsersDepartments: query({
    description: "List all registered users and technicians together with all departments and their responsible person.",
    exposeToAgent: true,
  }).returns<{ users: AppUser[]; departments: Department[] }>(),
  updateDepartment: mutation({
    description: "Change the responsible person of a department.",
    exposeToAgent: true,
    input: z.object({
      id: z.number().int().describe("Department id"),
      manager: z.string().trim().max(100).describe("Responsible person for the department"),
    }),
  }).returns<Department>(),

  createUser: mutation({
    description: "Register a user with department, contact and assigned equipment.",
    exposeToAgent: true,
    input: userInput,
  }).returns<AppUser>(),
  updateUser: mutation({
    description: "Update a registered user.",
    exposeToAgent: true,
    input: userInput.extend({ id: z.number().int().describe("User id") }),
  }).returns<AppUser>(),
  listSurveysFaqVotes: query({
    description: "List all satisfaction surveys and FAQ vote counts together.",
    exposeToAgent: true,
  }).returns<{ surveys: Survey[]; faqVotes: FaqVote[] }>(),
  createSurvey: mutation({
    description: "Register a satisfaction survey for a resolved or closed ticket.",
    exposeToAgent: true,
    input: z.object({
      ticketId: z.number().int().describe("Ticket id"),
      rating: z.number().int().min(1).max(5).describe("Satisfaction rating from 1 to 5 stars"),
      comment: z.string().trim().max(1000).describe("Optional user comment"),
    }),
  }).returns<Survey>(),
  listEquipmentMaintenance: query({
    description: "List all registered equipment and all preventive maintenance appointments together.",
    exposeToAgent: true,
  }).returns<{ equipment: Equipment[]; maintenance: Maintenance[] }>(),
  saveEquipment: mutation({
    description: "Register a piece of equipment, or update it when id is provided.",
    exposeToAgent: true,
    input: equipmentInput.extend({ id: z.number().int().optional().describe("Equipment id for update, omit to create") }),
  }).returns<Equipment>(),
  listTicketComments: query({
    description: "List all internal notes and ticket conversation messages, newest first.",
    exposeToAgent: true,
  }).returns<TicketComment[]>(),
  createTicketComment: mutation({
    description: "Add a conversation message or internal note to a ticket.",
    exposeToAgent: true,
    input: z.object({
      ticketId: z.number().int().describe("Ticket id"),
      author: z.string().trim().min(1).max(100).describe("Name of the person writing the message"),
      body: z.string().trim().min(1).max(2000).describe("Message text"),
      internal: z.boolean().describe("True for a technician-only internal note"),
    }),
  }).returns<TicketComment>(),
  listTicketHistory: query({
    description: "List the full change history of all tickets, newest first.",
    exposeToAgent: true,
  }).returns<TicketHistory[]>(),
  listBackupAudit: query({
    description: "List the backup history and the audit log together, filtered by actor, module, action type, date and detail search.",
    exposeToAgent: true,
    input: z.object({
      actor: z.string().trim().max(100).describe("Filter by actor name, empty for all"),
      module: z.string().trim().max(100).describe("Filter by module, empty for all"),
      actionType: z.string().trim().max(100).describe("Filter by action type, empty for all"),
      from: z.string().trim().max(10).describe("Filter from date YYYY-MM-DD, empty for all"),
      to: z.string().trim().max(10).describe("Filter to date YYYY-MM-DD, empty for all"),
      query: z.string().trim().max(200).describe("Search text in the audit detail, empty for all"),
    }),
  }).returns<{ backups: BackupRecord[]; audit: AuditEntry[] }>(),
  createMaintenance: mutation({
    description: "Schedule preventive maintenance for a piece of equipment.",
    exposeToAgent: true,
    input: z.object({
      equipmentId: z.number().int().describe("Equipment id"),
      type: z.enum(maintenanceTypes).describe("Maintenance type"),
      technician: z.string().trim().max(100).describe("Responsible technician name"),
      scheduledDate: z.string().trim().min(1).max(10).describe("Scheduled date YYYY-MM-DD"),
      frequency: z.enum(maintenanceFrequencies).describe("Maintenance frequency"),
      notes: z.string().trim().max(1000).describe("Optional notes"),
    }),
  }).returns<Maintenance>(),
  syncSlaNotifications: mutation({
    description: "Create missing SLA alerts for overdue or at-risk open tickets and return all notifications.",
    exposeToAgent: true,
  }).returns<Notification[]>(),
  markNotifications: mutation({
    description: "Mark one notification as read, or every notification when all is true.",
    exposeToAgent: true,
    input: z.object({
      id: z.number().int().nullable().describe("Notification id, null when marking all as read"),
      all: z.boolean().describe("True to mark every notification as read"),
    }),
  }).returns<Notification[]>(),
  updateMaintenanceStatus: mutation({
    description: "Change a maintenance appointment: pass status to change only the status, or pass equipment, type, technician, date, frequency and notes to update all its fields.",
    exposeToAgent: true,
    input: z.object({
      id: z.number().int().describe("Maintenance id"),
      status: z.enum(maintenanceStatuses).optional().describe("New maintenance status"),
      equipmentId: z.number().int().optional().describe("Equipment id for a full update"),
      type: z.enum(maintenanceTypes).optional().describe("Maintenance type for a full update"),
      technician: z.string().trim().max(100).optional().describe("Responsible technician name"),
      scheduledDate: z.string().trim().min(1).max(10).optional().describe("Scheduled date YYYY-MM-DD"),
      frequency: z.enum(maintenanceFrequencies).optional().describe("Maintenance frequency"),
      notes: z.string().trim().max(1000).optional().describe("Optional notes"),
    }),
  }).returns<Maintenance>(),
  manageBackup: mutation({
    description: "Create a full JSON backup of tickets, users, inventory, maintenance and settings, or restore all data from a JSON backup payload that replaces current data.",
    exposeToAgent: true,
    input: z.object({
      action: z.enum(["create", "restore"]).describe("Create a new backup or restore from the payload"),
      payload: z.string().max(10000000).describe("Full JSON backup payload for restore, empty for create"),
    }),
  }).returns<BackupExport>(),
  voteFaqHelpful: mutation({
    description: "Record one helpful or not helpful vote for an FAQ answer.",
    exposeToAgent: true,
    input: z.object({
      faqId: z.number().int().min(1).describe("FAQ answer id"),
      helpful: z.boolean().describe("True when the answer was helpful, false when it was not"),
    }),
  }).returns<FaqVote>(),
  getKpiGoal: query({
    description: "Get the monthly KPI goals for a month, with defaults when no goal was saved yet.",
    exposeToAgent: true,
    input: z.object({ month: z.string().trim().min(7).max(7).describe("Month as YYYY-MM") }),
  }).returns<KpiGoal>(),
  saveKpiGoal: mutation({
    description: "Save the monthly KPI goals for a month.",
    exposeToAgent: true,
    input: z.object({
      month: z.string().trim().min(7).max(7).describe("Month as YYYY-MM"),
      resolvedTarget: z.number().int().min(1).max(10000).describe("Target of tickets resolved in the month"),
      slaTarget: z.number().min(0).max(100).describe("Target SLA compliance percentage"),
      satisfactionTarget: z.number().min(0).max(5).describe("Target average satisfaction from 0 to 5"),
      resolutionTargetHours: z.number().min(1).max(720).describe("Target average resolution time in hours"),
    }),
  }).returns<KpiGoal>(),
  listEnterprise: query({
    description: "List assets, disposals, assignments, minutes, audits, findings, suppliers, licenses and knowledge articles together.",
    exposeToAgent: true,
  }).returns<{ assets: Asset[]; disposals: AssetDisposal[]; assignments: Assignment[]; minutes: Minute[]; audits: Audit[]; findings: Finding[]; suppliers: Supplier[]; licenses: LicenseContract[]; knowledge: KnowledgeArticle[] }>(),
  saveEnterprise: mutation({
    description: "Create or change the status of one enterprise record: asset, disposal, assignment, minute, audit, finding, supplier, license or knowledge. For create, pass the record fields; for updateStatus, pass id and status.",
    exposeToAgent: true,
    input: z.object({
      entity: z.enum(["asset", "disposal", "assignment", "minute", "audit", "finding", "supplier", "license", "knowledge"]).describe("Record type"),
      action: z.enum(["create", "update", "updateStatus"]).describe("Create a new record, update all its fields, or change its status"),
      id: z.number().int().optional().describe("Record id for updateStatus"),
      status: z.string().trim().max(60).optional().describe("New status for updateStatus"),
      assetCode: z.string().trim().max(40).optional().describe("Asset code"),
      type: z.string().trim().max(50).optional().describe("Asset or minute type"),
      brand: z.string().trim().max(80).optional().describe("Brand"),
      model: z.string().trim().max(100).optional().describe("Model"),
      serial: z.string().trim().max(100).optional().describe("Serial"),
      location: z.string().trim().max(100).optional().describe("Location"),
      responsible: z.string().trim().max(100).optional().describe("Responsible person"),
      department: z.string().trim().max(100).optional().describe("Department"),
      purchaseValue: z.number().min(0).max(1000000000).optional().describe("Purchase value"),
      purchaseDate: z.string().trim().max(10).optional().describe("Purchase date YYYY-MM-DD"),
      usefulLifeYears: z.number().int().min(1).max(20).optional().describe("Useful life in years"),
      assetId: z.number().int().optional().describe("Asset id for disposal or assignment"),
      reason: z.string().trim().max(60).optional().describe("Disposal reason"),
      disposalDate: z.string().trim().max(10).optional().describe("Disposal date YYYY-MM-DD"),
      authorizedBy: z.string().trim().max(100).optional().describe("Person who authorizes the disposal"),
      minuteNumber: z.string().trim().max(60).optional().describe("Related minute number"),
      notes: z.string().trim().max(1000).optional().describe("Notes"),
      deliveredTo: z.string().trim().max(100).optional().describe("Person who receives the asset"),
      deliveredBy: z.string().trim().max(100).optional().describe("Person who delivers the asset"),
      deliveredDate: z.string().trim().max(10).optional().describe("Delivery date YYYY-MM-DD"),
      conditionOnDelivery: z.string().trim().max(100).optional().describe("Condition on delivery"),
      conditionOnReturn: z.string().trim().max(100).optional().describe("Condition on return"),
      returnDate: z.string().trim().max(10).optional().describe("Return date YYYY-MM-DD"),
      number: z.string().trim().max(60).optional().describe("Minute number"),
      title: z.string().trim().max(160).optional().describe("Minute title"),
      date: z.string().trim().max(10).optional().describe("Minute date YYYY-MM-DD"),
      participants: z.string().trim().max(500).optional().describe("Participants"),
      content: z.string().trim().max(3000).optional().describe("Minute content"),
      relatedCode: z.string().trim().max(60).optional().describe("Related code"),
      code: z.string().trim().max(40).optional().describe("Audit or finding code"),
      scope: z.string().trim().max(300).optional().describe("Audit scope"),
      auditor: z.string().trim().max(100).optional().describe("Auditor name"),
      startDate: z.string().trim().max(10).optional().describe("Start date YYYY-MM-DD"),
      endDate: z.string().trim().max(10).optional().describe("End date YYYY-MM-DD"),
      rating: z.string().trim().max(60).optional().describe("Audit rating"),
      auditId: z.number().int().optional().describe("Audit id for a finding"),
      severity: z.string().trim().max(20).optional().describe("Finding severity"),
      category: z.string().trim().max(100).optional().describe("Finding category"),
      evidence: z.string().trim().max(2000).optional().describe("Evidence"),
      rootCause: z.string().trim().max(2000).optional().describe("Root cause"),
      correctiveAction: z.string().trim().max(2000).optional().describe("Corrective action"),
      dueDate: z.string().trim().max(10).optional().describe("Due date YYYY-MM-DD"),
      name: z.string().trim().max(160).optional().describe("Supplier or license name"),
      contact: z.string().trim().max(100).optional().describe("Supplier contact person"),
      email: z.string().trim().max(160).optional().describe("Supplier email"),
      phone: z.string().trim().max(60).optional().describe("Supplier phone"),
      service: z.string().trim().max(200).optional().describe("Supplier service"),
      supplierId: z.number().int().optional().describe("Supplier id for a license"),
      supplierName: z.string().trim().max(160).optional().describe("Supplier name for a license"),
      seats: z.number().int().min(0).max(100000).optional().describe("License seats"),
      cost: z.number().min(0).max(1000000000).optional().describe("License cost"),
      startDate: z.string().trim().max(10).optional().describe("License start date YYYY-MM-DD"),
      endDate: z.string().trim().max(10).optional().describe("License end date YYYY-MM-DD"),
      excerpt: z.string().trim().max(500).optional().describe("Knowledge article excerpt"),
      body: z.string().trim().max(5000).optional().describe("Knowledge article body"),
    }),
  }).returns<any>(),
});
