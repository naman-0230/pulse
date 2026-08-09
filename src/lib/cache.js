/**
 * In-memory cache with invalidation
 * Cache lives forever until explicitly invalidated
 */

const cache = new Map();
const listeners = new Map(); // key → Set<callback>

/**
 * Get cached value (or undefined if not cached)
 */
export function cacheGet(key) {
  return cache.get(key);
}

/**
 * Set cached value
 */
export function cacheSet(key, value) {
  cache.set(key, value);
  notify(key);
}

/**
 * Check if key exists in cache
 */
export function cacheHas(key) {
  return cache.has(key);
}

/**
 * Remove a specific key
 */
export function cacheInvalidate(key) {
  cache.delete(key);
  notify(key);
}

/**
 * Remove all keys matching a prefix
 * Useful for invalidating groups (e.g., "threads:" invalidates all thread queries)
 */
export function cacheInvalidatePrefix(prefix) {
  const keysToDelete = [];
  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) keysToDelete.push(key);
  }
  keysToDelete.forEach((key) => {
    cache.delete(key);
    notify(key);
  });
}

/**
 * Clear entire cache (rarely needed)
 */
export function cacheClear() {
  const keys = [...cache.keys()];
  cache.clear();
  keys.forEach(notify);
}

/**
 * Subscribe to changes on a specific key
 * Returns unsubscribe function
 */
export function cacheSubscribe(key, callback) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key).add(callback);
  return () => {
    listeners.get(key)?.delete(callback);
  };
}

/**
 * Subscribe to changes on any key matching a prefix
 */
export function cacheSubscribePrefix(prefix, callback) {
  const wrapped = (key) => {
    if (key.startsWith(prefix)) callback(key);
  };
  if (!listeners.has("*")) listeners.set("*", new Set());
  listeners.get("*").add(wrapped);
  return () => {
    listeners.get("*")?.delete(wrapped);
  };
}

function notify(key) {
  listeners.get(key)?.forEach((cb) => cb(key));
  listeners.get("*")?.forEach((cb) => cb(key));
}

// ─── Semantic invalidation helpers ──────────────────────────
// Called after specific actions to invalidate relevant caches

export function invalidateThreads() {
  cacheInvalidatePrefix("threads:");
  cacheInvalidatePrefix("dashboard:");
}

export function invalidateThread(threadId) {
  cache.delete(`thread:${threadId}`);
  notify(`thread:${threadId}`);
  // Also invalidate the list since thread data changed
  cacheInvalidatePrefix("threads:");
  cacheInvalidatePrefix("dashboard:");
}

export function invalidateEmail(emailId) {
  cache.delete(`email:${emailId}`);
  notify(`email:${emailId}`);
}

export function invalidateAccounts() {
  cacheInvalidatePrefix("accounts:");
}

export function invalidateSettings() {
  cacheInvalidatePrefix("settings:");
}

export function invalidateDashboard() {
  cacheInvalidatePrefix("dashboard:");
}

export function invalidateAll() {
  cacheClear();
}