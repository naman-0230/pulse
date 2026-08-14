const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'
const VAPID_PUBLIC = import.meta.env.VITE_VAPID_PUBLIC_KEY

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = window.atob(base64)
  const output = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) output[i] = raw.charCodeAt(i)
  return output
}

/**
 * Check current notification permission state
 */
export function getPermissionState() {
  if (!('Notification' in window)) return 'unsupported'
  return Notification.permission // 'granted' | 'denied' | 'default'
}

/**
 * Check if user is subscribed
 */
export async function isSubscribed() {
  if (!('serviceWorker' in navigator)) return false
  const reg = await navigator.serviceWorker.ready
  const sub = await reg.pushManager.getSubscription()
  return Boolean(sub)
}

/**
 * Request permission and subscribe
 */
export async function subscribe() {
  if (!('serviceWorker' in navigator)) {
    throw new Error('Service workers not supported in this browser')
  }
  if (!('PushManager' in window)) {
    throw new Error('Push notifications not supported in this browser')
  }
  if (!VAPID_PUBLIC) {
    throw new Error('VAPID public key not configured')
  }

  // Request permission
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') {
    throw new Error('Notification permission denied')
  }

  // Wait for service worker
  const reg = await navigator.serviceWorker.ready

  // Check if already subscribed
  let sub = await reg.pushManager.getSubscription()
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC),
    })
  }

  // Send subscription to backend
  const token = localStorage.getItem('pulse_auth_token')
  const res = await fetch(`${API_URL}/pulse/push/subscribe`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify({
      endpoint: sub.endpoint,
      keys: {
        p256dh: btoa(String.fromCharCode(...new Uint8Array(sub.getKey('p256dh')))),
        auth: btoa(String.fromCharCode(...new Uint8Array(sub.getKey('auth')))),
      },
      deviceLabel: navigator.userAgent.slice(0, 80),
    }),
  })

  if (!res.ok) throw new Error('Failed to save subscription')
  return { subscribed: true }
}

/**
 * Unsubscribe from push
 */
export async function unsubscribe() {
  const reg = await navigator.serviceWorker.ready
  const sub = await reg.pushManager.getSubscription()
  if (!sub) return { unsubscribed: true }

  const endpoint = sub.endpoint
  await sub.unsubscribe()

  const token = localStorage.getItem('pulse_auth_token')
  await fetch(`${API_URL}/pulse/push/unsubscribe`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify({ endpoint }),
  })

  return { unsubscribed: true }
}

/**
 * Send test notification
 */
export async function sendTest() {
  const token = localStorage.getItem('pulse_auth_token')
  const res = await fetch(`${API_URL}/pulse/push/test`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  })
  return res.json()
}