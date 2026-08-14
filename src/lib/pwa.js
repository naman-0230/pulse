import { registerSW } from 'virtual:pwa-register'

let updateHandlerCallback = null
let installPromptDeferred = null

/**
 * Set a callback to be notified when an update is available
 */
export function onUpdateAvailable(callback) {
  updateHandlerCallback = callback
}

/**
 * Initialize service worker
 */
export function initPWA() {
  const updateSW = registerSW({
    onNeedRefresh() {
      if (updateHandlerCallback) {
        updateHandlerCallback(updateSW)
      }
    },
    onOfflineReady() {
      console.log('[PWA] App ready to work offline')
    },
  })
  return updateSW
}

/**
 * Listen for install prompt (Chrome/Android)
 */
export function setupInstallPrompt(callback) {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    installPromptDeferred = e
    callback(true)
  })

  window.addEventListener('appinstalled', () => {
    installPromptDeferred = null
    callback(false)
    localStorage.setItem('pulse_installed', 'true')
  })
}

/**
 * Trigger install prompt (must be called from user interaction)
 */
export async function triggerInstall() {
  if (!installPromptDeferred) return { outcome: 'unavailable' }
  installPromptDeferred.prompt()
  const result = await installPromptDeferred.userChoice
  installPromptDeferred = null
  return result
}

/**
 * Check if PWA is currently running as installed app
 */
export function isRunningAsPWA() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}

/**
 * Check if user has dismissed install prompt
 */
export function isInstallPromptDismissed() {
  return localStorage.getItem('pulse_install_dismissed') === 'true'
}

/**
 * Mark install prompt as dismissed
 */
export function dismissInstallPrompt() {
  localStorage.setItem('pulse_install_dismissed', 'true')
}