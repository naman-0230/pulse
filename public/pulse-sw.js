import { precacheAndRoute, cleanupOutdatedCaches } from 'workbox-precaching'
import { registerRoute } from 'workbox-routing'
import { CacheFirst, NetworkFirst } from 'workbox-strategies'
import { ExpirationPlugin } from 'workbox-expiration'
import { CacheableResponsePlugin } from 'workbox-cacheable-response'

// Precache assets
cleanupOutdatedCaches()
precacheAndRoute(self.__WB_MANIFEST || [])

// Cache Google Fonts
registerRoute(
  /^https:\/\/fonts\.(gstatic|googleapis)\.com/,
  new CacheFirst({
    cacheName: 'google-fonts',
    plugins: [
      new ExpirationPlugin({ maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 }),
    ],
  })
)

// Cache Pulse API with network-first
registerRoute(
  ({ url }) => url.pathname.startsWith('/pulse/'),
  new NetworkFirst({
    cacheName: 'pulse-api',
    networkTimeoutSeconds: 5,
    plugins: [
      new ExpirationPlugin({ maxEntries: 100, maxAgeSeconds: 60 * 5 }),
      new CacheableResponsePlugin({ statuses: [0, 200] }),
    ],
  })
)

// Handle skipWaiting message
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})

// ─── PUSH NOTIFICATIONS ────────────────────────────

self.addEventListener('push', (event) => {
  if (!event.data) return

  let payload = {}
  try {
    payload = event.data.json()
  } catch {
    payload = { title: event.data.text() || 'New notification', body: '' }
  }

  const {
    title = 'Pulse',
    body = '',
    icon = '/icons/icon-192.png',
    badge = '/icons/icon-192.png',
    url = '/',
    tag,
    requireInteraction = false,
    actions = [],
    data = {},
  } = payload

  const options = {
    body,
    icon,
    badge,
    tag,
    requireInteraction,
    actions,
    data: { ...data, url },
  }

  event.waitUntil(self.registration.showNotification(title, options))
})

// Click handler
self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  const notifData = event.notification.data || {}
  const url = notifData.url || '/'
  const action = event.action

  // Handle action buttons
  if (action === 'snooze' && notifData.threadId) {
    // Fire snooze API call
    event.waitUntil(
      fetch(
        `https://ledger-production-5edf.up.railway.app/pulse/actions/thread/${notifData.threadId}/snooze`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            snoozedUntil: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
          }),
        }
      ).catch(() => {})
    )
    return
  }

  // Default: open the URL
  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clients) => {
        // Focus existing window if open
        for (const client of clients) {
          if (client.url.includes(new URL(url, client.url).pathname) && 'focus' in client) {
            return client.focus()
          }
        }
        // Otherwise open new
        if (self.clients.openWindow) {
          return self.clients.openWindow(url)
        }
      })
  )
})