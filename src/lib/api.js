/**
 * API wrapper for Pulse backend
 * Handles auth token, error handling, JSON parsing
 */
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const TOKEN_KEY = "pulse_auth_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

/**
 * Core fetch wrapper
 */
async function request(path, options = {}) {
  const {
    method = "GET",
    body,
    headers = {},
    ...rest
  } = options;

  const token = getToken();

  const finalHeaders = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...headers,
  };

  const config = {
    method,
    headers: finalHeaders,
    ...rest,
  };

  if (body && method !== "GET") {
    config.body = typeof body === "string" ? body : JSON.stringify(body);
  }

  const res = await fetch(`${API_URL}${path}`, config);

  // Handle empty responses
  const contentType = res.headers.get("content-type");
  const isJson = contentType && contentType.includes("application/json");
  const data = isJson ? await res.json() : await res.text();

  if (!res.ok) {
    // Auto-logout on token expiry
    if (res.status === 401 && getToken()) {
      setToken(null);
      // Reload will trigger AuthGate to show login screen
      window.location.reload();
    }

    const message = (isJson && data?.error) || `Request failed (${res.status})`;
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

// ─── Convenience methods ──────────────────────────
export const api = {
  get: (path, options) => request(path, { ...options, method: "GET" }),
  post: (path, body, options) =>
    request(path, { ...options, method: "POST", body }),
  patch: (path, body, options) =>
    request(path, { ...options, method: "PATCH", body }),
  put: (path, body, options) =>
    request(path, { ...options, method: "PUT", body }),
  delete: (path, options) => request(path, { ...options, method: "DELETE" }),
};

// ─── High-level API methods ──────────────────────────

export const pulseApi = {
  // Auth
  authStatus: () => api.get("/auth/status"),
  login: (password, totpCode, deviceLabel) =>
    api.post("/auth/login", { password, totpCode, deviceLabel }),
  logout: () => api.post("/auth/logout"),

  // Accounts
  listAccounts: () => api.get("/pulse/auth/accounts"),
  connectAccountUrl: () => api.get("/pulse/auth/connect"),
  disconnectAccount: (id) => api.delete(`/pulse/auth/accounts/${id}`),

  // Emails
  listEmails: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return api.get(`/pulse/emails${q ? `?${q}` : ""}`);
  },
  getEmail: (id) => api.get(`/pulse/emails/${id}`),
  syncAll: (maxResults = 20) =>
    api.post("/pulse/emails/sync-all", { maxResults }),
  syncAccount: (accountId, maxResults = 20) =>
    api.post(`/pulse/emails/sync/${accountId}`, { maxResults }),

  // Processing
  processEmail: (id) => api.post(`/pulse/process/email/${id}`),
  processPending: (limit = 20) => api.post("/pulse/process/pending", { limit }),
  processStats: (days = 7) => api.get(`/pulse/process/stats?days=${days}`),

  // Digest
  todayDigest: () => api.get("/pulse/digest/today"),
  digestByDate: (date) => api.get(`/pulse/digest/${date}`),
  regenerateDigest: (date) => api.post("/pulse/digest/regenerate", { date }),
  listDigests: (limit = 14) => api.get(`/pulse/digest?limit=${limit}`),

  // Bridge to Daybook
  pushToDaybook: (emailId) => api.post(`/pulse/bridge/push/${emailId}`),
  pushAllToDaybook: (limit = 50) =>
    api.post("/pulse/bridge/push-all", { limit }),

    // Settings
  getSettings: () => api.get("/pulse/settings"),
  updateSetting: (key, value) =>
    api.patch(`/pulse/settings/${key}`, { value }),
  bulkUpdateSettings: (settings) =>
    api.put("/pulse/settings", { settings }),

    // Auto-sync
  autoSyncStatus: () => api.get("/pulse/autosync/status"),
  autoSyncRun: () => api.post("/pulse/autosync/run"),
  autoSyncStart: (intervalMinutes) =>
    api.post("/pulse/autosync/start", { intervalMinutes }),
  autoSyncStop: () => api.post("/pulse/autosync/stop"),
  autoSyncSetInterval: (intervalMinutes) =>
    api.patch("/pulse/autosync/interval", { intervalMinutes }),

    // Threads
  listThreads: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return api.get(`/pulse/threads${q ? `?${q}` : ""}`);
  },
  getThread: (id) => api.get(`/pulse/threads/${id}`),
  regenerateThread: (id) => api.post(`/pulse/threads/${id}/regenerate`),
  backfillThreads: (limit = 1000) =>
    api.post("/pulse/threads/backfill", { limit }),

    // Actions
  markThreadRead: (id) => api.post(`/pulse/actions/thread/${id}/read`),
  markThreadUnread: (id) => api.post(`/pulse/actions/thread/${id}/unread`),
  archiveThread: (id) => api.post(`/pulse/actions/thread/${id}/archive`),
  unarchiveThread: (id) => api.post(`/pulse/actions/thread/${id}/unarchive`),
  starThread: (id, star = true) =>
    api.post(`/pulse/actions/thread/${id}/star`, { star }),
  snoozeThread: (id, snoozedUntil) =>
    api.post(`/pulse/actions/thread/${id}/snooze`, { snoozedUntil }),
  unsnoozeThread: (id) => api.post(`/pulse/actions/thread/${id}/unsnooze`),
  markEmailRead: (id) => api.post(`/pulse/actions/email/${id}/read`),
  sendReply: (emailId, body) =>
    api.post(`/pulse/actions/email/${emailId}/reply`, { body }),

    // Push to Daybook (extended)
  pushFinance: (emailId, override) =>
    api.post(`/pulse/push/finance/${emailId}`, { override }),
  pushSubscription: (emailId, override) =>
    api.post(`/pulse/push/subscription/${emailId}`, { override }),
  pushTravel: (emailId, override) =>
    api.post(`/pulse/push/travel/${emailId}`, { override }),
  pushPerson: (emailId) => api.post(`/pulse/push/person/${emailId}`),

    // Rules
  listRules: () => api.get("/pulse/rules"),
  createRule: (data) => api.post("/pulse/rules", data),
  updateRule: (id, data) => api.patch(`/pulse/rules/${id}`, data),
  deleteRule: (id) => api.delete(`/pulse/rules/${id}`),

  // Topics
  listTopics: () => api.get("/pulse/topics"),
  createTopic: (data) => api.post("/pulse/topics", data),
  updateTopic: (id, data) => api.patch(`/pulse/topics/${id}`, data),
  deleteTopic: (id) => api.delete(`/pulse/topics/${id}`),

  // Feedback
  sendFeedback: (data) => api.post("/pulse/feedback", data),
  feedbackStats: () => api.get("/pulse/feedback/stats"),

  // Memory
  suggestedPeople: () => api.get("/pulse/memory/suggested-people"),

    // Digest extended
  eveningDigest: (force = false) =>
    api.get(`/pulse/digest/evening${force ? "?force=true" : ""}`),
  weeklyDigest: (force = false) =>
    api.get(`/pulse/digest/weekly${force ? "?force=true" : ""}`),
  monthlyDigest: (force = false) =>
    api.get(`/pulse/digest/monthly${force ? "?force=true" : ""}`),
  listDigestsByType: (type, limit = 30) =>
    api.get(`/pulse/digest?type=${type}&limit=${limit}`),

  // Nudges
  getNudges: () => api.get("/pulse/nudges"),

    // Usage
  getUsageState: () => api.get("/pulse/usage/state"),
  getUsageHistory: (days = 14) => api.get(`/pulse/usage/history?days=${days}`),
  getUsageBreakdown: (days = 7) => api.get(`/pulse/usage/by-operation?days=${days}`),
  getUsageProjection: () => api.get("/pulse/usage/projection"),

  // Nudge dismissal
  dismissNudge: (nudgeId, reappearAfter = null) =>
    api.post("/pulse/nudges/dismiss", { nudge_id: nudgeId, reappear_after: reappearAfter }),

    // Attachments
  attachmentDownloadUrl: (attachmentId) =>
    `${API_URL}/pulse/attachments/${attachmentId}/download`,

    // Security dashboard
  getSessions: () => api.get("/auth/sessions"),
  revokeSession: (id) => api.delete(`/auth/sessions/${id}`),
  getSecurityEvents: (limit = 50, filters = {}) => {
    const q = new URLSearchParams({ limit, ...filters }).toString();
    return api.get(`/pulse/security/events?${q}`);
  },
  getSecurityStats: (hours = 24) =>
    api.get(`/pulse/security/stats?hours=${hours}`),

    // Search
  searchEmails: (q, limit = 20, offset = 0) =>
    api.get(`/pulse/search?q=${encodeURIComponent(q)}&limit=${limit}&offset=${offset}`),
  askQuestion: (question) => api.post("/pulse/search/ask", { question }),

    exportBackup: async () => {
    const res = await api.get("/pulse/backup/export");
    const blob = new Blob([JSON.stringify(res, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pulse-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },
  runCleanup: () => api.post("/pulse/backup/cleanup"),
};