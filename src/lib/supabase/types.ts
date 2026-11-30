// Tipos de las tablas editables del CMS.

export interface Plan {
  id: string;
  name: string;
  slug: string;
  usd: string | null;
  period: string | null;
  dop: string | null;
  featured: boolean;
  features: string[];
  team: string | null;
  plan_limit: string | null;
  sort_order: number;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: string | null;
  href: string | null;
  img: string | null;
  cls: string | null;
  sort_order: number;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  category: string | null;
  excerpt: string | null;
  content: string | null;
  img: string | null;
  post_date: string | null;
  read_time: string | null;
  published: boolean;
  sort_order: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string | null;
  bio: string | null;
  photo: string | null;
  email: string | null;
  auth_user_id: string | null;
  sort_order: number;
}

export interface Brand {
  id: string;
  name: string;
  image: string;
  sort_order: number;
}

export interface KanbanColumn {
  id: string;
  title: string;
  sort_order: number;
  // Columna terminal: al entrar aquí una tarjeta se considera entregada y se
  // sella su `completed_at`. Es un flag y no el título/orden porque las columnas
  // son editables: renombrar "Hecho" no debe romper el reporte de rendimiento.
  is_done: boolean;
  // Dueño de la columna. Los dos en null = columna global: la ve todo el equipo
  // y aparece con cualquier filtro. Con uno de los dos relleno la columna es de
  // ese cliente o de ese miembro, y solo se muestra cuando no hay filtro (para
  // que nada de trabajo quede oculto) o cuando se filtra justo por su dueño.
  // El check `kanban_columns_un_solo_dueno` impide que ambos estén rellenos.
  client_id: string | null;
  assignee_id: string | null;
}

export interface KanbanCard {
  id: string;
  column_id: string;
  title: string;
  description: string | null;
  priority: string | null;
  assignee_id: string | null;
  client_id: string | null;
  project_id: string | null;
  // true = la tarea está pendiente del cliente, no del equipo. `assignee_id`
  // sigue indicando quién la supervisa por nuestro lado (puede ser null).
  assigned_to_client: boolean;
  // Imagen de referencia de la tarea. `image_path` es el objeto en el bucket
  // `kanban-attachments`; `image_url` su URL pública ya resuelta.
  image_url: string | null;
  image_path: string | null;
  // Fecha límite de entrega (solo día, sin hora). Null = no medible.
  due_date: string | null;
  // Instante en que la tarjeta entró a una columna terminal. Se sella una vez y
  // se limpia si vuelve a salir, para que reabrir una tarea no falsee la métrica.
  completed_at: string | null;
  // Nota y evidencia que deja el cliente al marcar como completada una tarea
  // que se le asignó (`assigned_to_client`). Nunca las llena el equipo.
  client_comment: string | null;
  client_evidence: { url: string; path: string }[];
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  name: string;
  public_token: string;
  // Destinatario de los avisos de tareas pendientes del cliente. Null = no se
  // le puede notificar (el tablero lo advierte en lugar de fallar).
  email: string | null;
  // Razón social. Si está presente es el nombre que se imprime en la factura;
  // `name` sigue siendo el nombre corto con el que se le llama en el panel.
  company: string | null;
  contact_name: string | null;
  phone: string | null;
  // RNC o cédula, imprescindible para una factura con ITBIS válida en RD.
  tax_id: string | null;
  address: string | null;
  // Ya normalizada con esquema (https://…) al guardarse, para poder enlazarla
  // sin volver a validarla en cada lugar que la muestre.
  website: string | null;
  // Solo el día (YYYY-MM-DD): sirve para felicitarlo, no para facturar.
  birth_date: string | null;
  notes: string | null;
  // Campos adicionales que define el equipo, distintos para cada cliente
  // (Instagram, número de contrato, contacto secundario…). Mapa plano por
  // CHECK en la base de datos: nada de anidamiento.
  custom_fields: Record<string, string>;
  // Legacy: cuenta de auth del primer contacto del cliente. Los logins reales
  // viven en `client_contacts` desde que un cliente puede tener varios; esta
  // columna ya no se escribe, se conserva solo por compatibilidad histórica.
  auth_user_id: string | null;
  // false = archivado. Desaparece de los selectores de factura y de tareas pero
  // conserva su historial, que es justo lo que borrarlo destruiría.
  active: boolean;
  sort_order: number;
  created_at: string;
}

/**
 * Un login del panel del cliente. Varios contactos pueden compartir el mismo
 * `client_id` y por lo tanto ver los mismos proyectos, facturas y tareas.
 */
export interface ClientContact {
  id: string;
  client_id: string;
  // Null = invitado pero aún no completa /panel/registro.
  auth_user_id: string | null;
  name: string;
  email: string;
  invited_by: string | null;
  // Null = invitación pendiente.
  accepted_at: string | null;
  // Null = aún no ve (ni cierra) el video de bienvenida.
  welcome_video_seen_at: string | null;
  created_at: string;
}

// Video tutorial para clientes; `storage_path` vive en el bucket `client-videos`.
export interface ClientVideo {
  id: string;
  title: string;
  description: string | null;
  storage_path: string;
  is_welcome: boolean;
  sort_order: number;
  created_at: string;
}

export type ProjectStatus = "activo" | "pausado" | "completado" | "archivado";

// Proyecto operativo contratado por un cliente. El cliente sigue siendo la
// identidad de acceso al panel; el proyecto agrupa tareas, facturas y archivos.
export interface Project {
  id: string;
  client_id: string;
  name: string;
  slug: string | null;
  status: ProjectStatus;
  description: string | null;
  started_at: string | null;
  due_date: string | null;
  completed_at: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type AuditLevel = "green" | "yellow" | "red";

export interface FormSubmissionAnswer {
  level: AuditLevel;
  text: string;
}

export type FormSubmissionStatus =
  "nuevo" | "contactado" | "en_seguimiento" | "cerrado" | "descartado";

// Registro de una persona que completó la Auditoría Digital (/form).
export interface FormSubmission {
  id: string;
  name: string;
  business: string;
  phone: string | null;
  email: string;
  sector: string | null;
  selected_areas: string[];
  answers: Record<string, Record<string, FormSubmissionAnswer>>;
  notes: Record<string, string>;
  priorities: string[];
  scores: Record<string, AuditLevel>;
  status: FormSubmissionStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

// Estados de seguimiento de una solicitud de reunión (comparte el mismo
// vocabulario que las auditorías para mantener consistencia en el panel).
export type MeetingRequestStatus = FormSubmissionStatus;

// Registro de una persona que agendó una consulta (/contacto/agendar).
export interface MeetingRequest {
  id: string;
  name: string;
  role: string | null;
  email: string;
  phone: string | null;
  business: string | null;
  sector: string | null;
  stage: string | null;
  digital: string[];
  challenge: string | null;
  services: string[];
  budget: string | null;
  note: string | null;
  meeting_date: string | null;
  meeting_time: string | null;
  meeting_start: string | null;
  meet_link: string | null;
  calendar_event_id: string | null;
  // Cliente del panel que la solicitó (null en solicitudes del sitio público).
  client_id: string | null;
  project_id: string | null;
  // Resumen de lo hablado, visible para el cliente en su panel. `admin_notes`
  // sigue siendo interno.
  summary: string | null;
  status: MeetingRequestStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

/* ---------------- Panel de clientes ---------------- */

export type ClientFileKind = "credencial" | "contrato" | "documento" | "link";

// Recurso que el equipo comparte con el cliente en su panel. Un link vive en
// `url`; un archivo vive en `file_path` (bucket privado `client-files`, se
// sirve con URL firmada desde el servidor).
export interface ClientFile {
  id: string;
  client_id: string;
  project_id: string | null;
  kind: ClientFileKind;
  title: string;
  url: string | null;
  file_path: string | null;
  note: string | null;
  created_at: string;
}

// Propuesta comercial en HTML que se comparte con un link público protegido
// por contraseña (/propuestas/{client_slug}/{slug}). El HTML vive en el bucket
// privado `proposals`; `password_hash` es scrypt "salt:hash" y nunca sale al
// cliente. `first_viewed_at`/`view_count` dicen si el cliente ya la abrió.
export interface Proposal {
  id: string;
  client_id: string;
  client_slug: string;
  slug: string;
  title: string;
  file_path: string;
  password_hash: string;
  is_active: boolean;
  view_count: number;
  first_viewed_at: string | null;
  last_viewed_at: string | null;
  created_at: string;
}

// Volante/comprobante de pago que el cliente sube sobre una factura.
export interface InvoiceReceipt {
  id: string;
  invoice_id: string;
  client_id: string;
  file_path: string;
  note: string | null;
  created_at: string;
}

export type TableName =
  | "plans"
  | "portfolio"
  | "posts"
  | "team_members"
  | "brands"
  | "kanban_columns"
  | "kanban_cards"
  | "clients"
  | "projects"
  | "client_videos"
  | "form_submissions"
  | "meeting_requests"
  | "invoices"
  | "invoice_items"
  | "invoice_payments";

/* ---------------- Facturación ---------------- */

// A quién se le factura: un cliente externo o un miembro del equipo (lo que se
// le debe por su trabajo). Las dos FKs son excluyentes, con CHECK en la BD.
export type InvoiceParty = "client" | "team";

export type InvoiceCurrency = "DOP" | "USD";

export interface Invoice {
  id: string;
  number: string;
  party_type: InvoiceParty;
  client_id: string | null;
  project_id: string | null;
  team_member_id: string | null;
  // Nombre y correo congelados al emitir: la factura ya enviada no debe cambiar
  // si después se renombra o se borra el cliente.
  party_name: string;
  party_email: string | null;
  // Resto del snapshot fiscal, congelado igual que el nombre. Solo se llena para
  // clientes: a un miembro del equipo no se le factura con RNC.
  party_company: string | null;
  party_tax_id: string | null;
  party_phone: string | null;
  party_address: string | null;
  issued_at: string;
  // Fecha límite de pago (YYYY-MM-DD). Null en facturas anteriores.
  due_date: string | null;
  // Etapas de recordatorio ya enviadas (5, 1, 0 días antes del vencimiento).
  reminders_sent: number[];
  // Pago recurrente: cuota fija y días del mes en que se cobra (p. ej. 15 y 30).
  // `pay_days` vacío = sin recurrencia. `last_installment_on` es la fecha de
  // cobro (ciclo) ya avisada; `reminders_sent` guarda las etapas de ese ciclo.
  installment_amount: number | null;
  pay_days: number[];
  last_installment_on: string | null;
  currency: InvoiceCurrency;
  discount: number;
  tax_rate: number;
  description: string | null;
  note: string | null;
  public_token: string;
  // Espejo en Gestiono, necesario para cobrar con Stripe: Gestiono solo genera
  // links de pago sobre facturas suyas. Nulo mientras no se haya pedido el link.
  // `gestiono_link_amount` se congela porque el link cobra el saldo del momento
  // en que se generó, no el saldo actual.
  gestiono_pending_record_id: number | null;
  gestiono_share_url: string | null;
  gestiono_link_amount: number | null;
  gestiono_linked_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  concept: string;
  unit_price: number;
  quantity: number;
  unit: string;
  sort_order: number;
}

// Un pago. Varios por factura: así el PDF lista método y fecha de cada pago y
// el saldo se deriva de la suma, sin campo `paid_amount` que desincronizar.
export interface InvoicePayment {
  id: string;
  invoice_id: string;
  method: string;
  amount: number;
  paid_at: string;
  note: string | null;
  created_at: string;
}
