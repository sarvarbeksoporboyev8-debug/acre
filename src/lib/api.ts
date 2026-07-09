const API_BASE = "/api";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("acre-token");
}

async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  });
  if (res.status === 401) {
    localStorage.removeItem("acre-token");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data.data as T;
}

export type ExtractedFn = {
  id: string;
  title: string;
  powers: string;
  responsibility: string;
  source: string;
  confidence: "high" | "med" | "low";
  status: "pending" | "assessed" | "review";
};

export type RecentUpload = {
  id: number;
  name: string;
  department: string;
  size: string;
  status: "done" | "processing" | "failed";
  functions?: number;
  uploadedAt: string;
};

export type QuestionnaireAnswers = Record<number, { value: string; weight: number }>;

export async function fetchFunctions(): Promise<ExtractedFn[]> {
  return api("/functions");
}

export async function createFunction(payload: {
  fn_id: string;
  title: string;
  powers?: string;
  responsibility?: string;
  source?: string;
  confidence?: string;
  upload_id?: number;
}): Promise<{ created: boolean }> {
  return api("/functions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateFunction(
  id: string,
  payload: Partial<ExtractedFn>
): Promise<{ updated: boolean }> {
  return api(`/functions/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteFunction(id: string): Promise<{ deleted: boolean }> {
  return api(`/functions/${id}`, { method: "DELETE" });
}

export async function fetchUploads(): Promise<RecentUpload[]> {
  return api("/uploads");
}

export async function createUpload(payload: {
  name: string;
  department: string;
  organization?: string;
  edition?: string;
  officer?: string;
  size?: string;
}): Promise<{ id: number }> {
  return api("/uploads", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateUpload(
  id: number,
  payload: { status?: "done" | "processing" | "failed"; functions_count?: number }
): Promise<{ updated: boolean }> {
  return api(`/uploads/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteUpload(id: number): Promise<{ deleted: boolean }> {
  return api(`/uploads/${id}`, { method: "DELETE" });
}

export async function fetchQuestionnaire(fnId: string): Promise<QuestionnaireAnswers> {
  return api(`/questionnaire/${fnId}`);
}

export async function saveQuestionnaire(
  fnId: string,
  answers: QuestionnaireAnswers
): Promise<{ saved: boolean }> {
  return api(`/questionnaire/${fnId}`, {
    method: "POST",
    body: JSON.stringify(answers),
  });
}

export async function fetchReport(fnId: string): Promise<{
  score: number;
  level: string;
  created_at: string;
}> {
  return api(`/reports/${fnId}`);
}

export async function saveReport(
  fnId: string,
  payload: { score: number; level: string }
): Promise<{ saved: boolean }> {
  return api(`/reports/${fnId}`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchDocument(docId: string): Promise<{
  doc_id: string;
  title: string;
  content: string;
  status: string;
  version: string;
  created_at: string;
  fn_id: string;
  function_title: string;
}> {
  return api(`/documents/${docId}`);
}

export async function updateDocument(
  docId: string,
  payload: { status?: string; content?: string }
): Promise<{ updated: boolean }> {
  return api(`/documents/${docId}`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function loginUser(payload: {
  login: string;
  password: string;
}): Promise<{ user: { id: number; name: string; initials: string; role: string }; token: string }> {
  return api("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchMe(): Promise<{ id: number; name: string; initials: string; role: string }> {
  return api("/me");
}

export async function fetchUsers(): Promise<
  { id: number; login: string; name: string; initials: string; role: string; created_at: string }[]
> {
  return api("/users");
}

export async function createUser(payload: {
  login: string;
  password: string;
  name: string;
  initials: string;
  role: string;
}): Promise<{ id: number }> {
  return api("/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function deleteUser(id: number): Promise<{ deleted: boolean }> {
  return api(`/users/${id}`, { method: "DELETE" });
}

export async function fetchActivities(): Promise<
  {
    id: number;
    action: string;
    entity_type: string;
    entity_id: string;
    details: string;
    created_at: string;
    user_name: string;
    user_initials: string;
  }[]
> {
  return api("/activities");
}

export async function logActivity(payload: {
  action: string;
  entity_type?: string;
  entity_id?: string;
  details?: string;
}): Promise<{ id: number }> {
  return api("/activities", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchNotifications(): Promise<
  {
    id: string;
    text: string;
    time: string;
    read: boolean;
    entity_type?: string;
    entity_id?: string;
  }[]
> {
  return api("/notifications");
}

export async function bulkFunctions(payload: {
  action: "delete" | "update_status";
  ids: string[];
  status?: "pending" | "assessed" | "review";
}): Promise<{ deleted?: number; updated?: number }> {
  return api("/bulk", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function exportReportUrl(fnId: string): string {
  return `/api/export/${fnId}`;
}

export async function searchAll(q: string, limit = 20): Promise<{
  functions: { id: string; title: string; powers: string; responsibility: string; status: string }[];
  uploads: { id: number; name: string; department: string; status: string }[];
  documents: { id: string; title: string; status: string; function_title: string }[];
  users: { id: number; login: string; name: string; role: string }[];
}> {
  return api(`/search?q=${encodeURIComponent(q)}&limit=${limit}`);
}

export async function fetchNotes(fnId: string): Promise<
  { id: number; content: string; created_at: string; user_name: string; user_initials: string }[]
> {
  return api(`/notes?fn_id=${encodeURIComponent(fnId)}`);
}

export async function createNote(payload: { fn_id: string; content: string }): Promise<{ id: number }> {
  return api("/notes", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchDepartments(): Promise<
  {
    department: string;
    function_count: number;
    pending_count: number;
    assessed_count: number;
    review_count: number;
    document_count: number;
    avg_score: number;
  }[]
> {
  return api("/departments");
}

export async function fetchHealth(): Promise<{
  ok: boolean;
  status: string;
  db: { status: string; latency_ms: number };
  timestamp: string;
  version: string;
}> {
  return api("/health");
}

export async function fetchBackup(): Promise<Blob> {
  const token = getToken();
  const res = await fetch(`${API_BASE}/backup`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error("Backup failed");
  return res.blob();
}

export async function importFunctions(items: {
  fn_id: string;
  title: string;
  powers?: string;
  responsibility?: string;
  source?: string;
  confidence?: string;
  status?: string;
  upload_id?: number;
}[]): Promise<{ created: number; skipped: number; total: number }> {
  return api("/import", {
    method: "POST",
    body: JSON.stringify({ type: "functions", items }),
  });
}

export async function fetchSettings(): Promise<Record<string, string>> {
  return api("/settings");
}

export async function updateSettings(settings: Record<string, string>): Promise<{ updated: boolean }> {
  return api("/settings", {
    method: "PUT",
    body: JSON.stringify(settings),
  });
}

export async function cleanupData(type: "all" | "rate_limits" | "activities" = "all", days = 30): Promise<{
  deleted_rate_limits: number;
  deleted_activities: number;
  cutoff_days: number;
}> {
  return api(`/cleanup?type=${type}&days=${days}`, { method: "POST" });
}

export async function fetchAnalytics(days = 30): Promise<{
  daily_activity: { date: string; total: number; reports: number; questionnaires: number; documents: number }[];
  risk_distribution: { level: string; count: number; avg_score: number }[];
  top_risk_functions: { fn_id: string; title: string; score: number; level: string; created_at: string }[];
  assessed_over_time: { date: string; assessed_count: number }[];
  period_days: number;
}> {
  return api(`/analytics?days=${days}`);
}

export async function fetchRequestLogs(limit = 50, pathFilter = ""): Promise<
  { method: string; path: string; ip: string; user_id: number; status_code: number; duration_ms: number; created_at: string }[]
> {
  return api(`/request-logs?limit=${limit}&path=${encodeURIComponent(pathFilter)}`);
}

export async function fetchDigest(): Promise<{
  date: string;
  summary: { uploads: number; functions_assessed: number; reports_generated: number; documents_approved: number };
  high_risk_functions: { fn_id: string; title: string; score: number }[];
  recent_activity: { action: string; entity_type: string; entity_id: string; details: string; created_at: string }[];
}> {
  return api("/digest");
}

export async function fetchApiKeys(): Promise<
  { id: number; name: string; last_used_at: string; created_at: string }[]
> {
  return api("/api-keys");
}

export async function createApiKey(name?: string): Promise<{ id: number; key: string; name: string }> {
  return api("/api-keys", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export async function deleteApiKey(id: number): Promise<{ deleted: boolean }> {
  return api(`/api-keys?id=${id}`, { method: "DELETE" });
}

export async function fetchTemplates(category?: string): Promise<
  { id: number; category: string; title: string; powers: string; responsibility: string; source: string; confidence: string }[]
> {
  const qs = category ? `?category=${encodeURIComponent(category)}` : "";
  return api(`/templates${qs}`);
}

export async function applyTemplates(templateIds: number[], uploadId?: number): Promise<{ created: number }> {
  return api("/templates", {
    method: "POST",
    body: JSON.stringify({ template_ids: templateIds, upload_id: uploadId }),
  });
}

export async function compareFunctions(fnIds: string[]): Promise<{
  functions: { id: string; title: string; powers: string; responsibility: string; status: string }[];
  reports: { fn_id: string; score: number; level: string; created_at: string }[];
  answers: { fn_id: string; n: number; value: string; weight: number }[];
  compared_at: string;
}> {
  const qs = fnIds.map((id) => `fn_id=${encodeURIComponent(id)}`).join("&");
  return api(`/compare?${qs}`);
}

export async function checkIntegrity(): Promise<{
  ok: boolean;
  issue_count: number;
  issues: { type: string; description: string; count: number }[];
  checked_at: string;
}> {
  return api("/integrity");
}

export async function fetchAlerts(threshold = 8): Promise<{
  threshold: number;
  high_risk_functions: { fn_id: string; title: string; status: string; score: number; level: string; assessed_at: string }[];
  missing_reports: { fn_id: string; title: string; status: string; updated_at: string }[];
  stale_pending: { fn_id: string; title: string; created_at: string; updated_at: string }[];
  stale_drafts: { doc_id: string; title: string; function_id: string; function_title: string; created_at: string }[];
  alert_count: number;
  generated_at: string;
}> {
  return api(`/alerts?threshold=${threshold}`);
}

export async function fetchWebhooks(): Promise<
  { id: number; url: string; events: string; active: number; created_at: string }[]
> {
  return api("/webhooks");
}

export async function createWebhook(payload: { url: string; events: string; secret?: string }): Promise<{ id: number }> {
  return api("/webhooks", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateWebhook(id: number, payload: { active?: number; url?: string; events?: string }): Promise<{ updated: boolean }> {
  return api(`/webhooks?id=${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteWebhook(id: number): Promise<{ deleted: boolean }> {
  return api(`/webhooks?id=${id}`, { method: "DELETE" });
}

export async function refreshToken(): Promise<{ token: string; user: { id: number; name: string; initials: string; role: string } }> {
  return api("/auth/refresh", { method: "POST" });
}

export async function fetchStatus(): Promise<{
  status: string;
  services: { database: { status: string; latency_ms: number }; api: { status: string } };
  metrics: { today_activity: number; pending_uploads: number };
  timestamp: string;
  version: string;
}> {
  return api("/status");
}

export async function saveBatchQuestionnaire(items: { fn_id: string; answers: Record<number, { value: string; weight: number }> }[]): Promise<{ saved: number; errors: number; total: number }> {
  return api("/batch-questionnaire", {
    method: "POST",
    body: JSON.stringify({ items }),
  });
}

export async function fetchOrganizations(): Promise<
  { id: number; name: string; code: string; created_at: string; user_count: number; upload_count: number }[]
> {
  return api("/organizations");
}

export async function createOrganization(payload: { name: string; code?: string }): Promise<{ id: number }> {
  return api("/organizations", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
