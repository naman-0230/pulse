import { useEffect, useState } from 'react'
import { Bell, BellOff, Send, Volume2, VolumeX } from 'lucide-react'
import { pulseApi } from '../../lib/api'
import { getPermissionState, isSubscribed, subscribe, unsubscribe, sendTest } from '../../lib/notifications'
import { useToast } from '../shared/Toast'
import { useDialog } from '../shared/Dialog'
import Button from '../shared/Button'
import Toggle from '../shared/Toggle'
import SettingRow from './SettingRow'

export default function NotificationSettings({ settings, updateSetting }) {
  const toast = useToast()
  const dialog = useDialog()
  const [subscribed, setSubscribedState] = useState(false)
  const [permission, setPermission] = useState('default')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    check()
  }, [])

  async function check() {
    setPermission(getPermissionState())
    setSubscribedState(await isSubscribed())
  }

  async function handleEnable() {
    setBusy(true)
    try {
      await subscribe()
      toast.success('Notifications enabled')
      await check()
    } catch (err) {
      dialog.alert({
        title: 'Could not enable notifications',
        message: err.message,
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleDisable() {
    setBusy(true)
    try {
      await unsubscribe()
      toast.success('Notifications disabled')
      await check()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleTest() {
    try {
      const res = await sendTest()
      if (res.sent > 0) {
        toast.success(`Test notification sent to ${res.sent} device(s)`)
      } else {
        toast.info(`No notification sent: ${res.skipped || 'unknown'}`)
      }
    } catch (err) {
      toast.error(err.message)
    }
  }

  async function handleSilenceForHours(hours) {
    const until = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString()
    await updateSetting('notify_manual_silence_until', until)
    toast.success(`Silenced for ${hours} hour${hours === 1 ? '' : 's'}`)
  }

  async function handleUnsilence() {
    await updateSetting('notify_manual_silence_until', null)
    toast.success('Silence cleared')
  }

  const isSilenced =
    settings.notify_manual_silence_until &&
    new Date(settings.notify_manual_silence_until) > new Date()

  const canNotify = permission === 'granted' && subscribed

  return (
    <>
      {/* Master enable */}
      <SettingRow
        label={canNotify ? 'Notifications enabled' : 'Enable notifications'}
        description={
          permission === 'denied'
            ? 'Blocked in browser settings. Unblock in browser then reload.'
            : canNotify
            ? 'This device will receive push notifications.'
            : 'Get notified about urgent emails and digests.'
        }
        control={
          canNotify ? (
            <Button variant="soft" size="sm" onClick={handleDisable} disabled={busy}>
              <BellOff size={12} /> Disable
            </Button>
          ) : (
            <Button
              variant="accent"
              size="sm"
              onClick={handleEnable}
              disabled={busy || permission === 'denied'}
            >
              <Bell size={12} /> Enable
            </Button>
          )
        }
      />

      {canNotify && (
        <>
          <SettingRow
            label="Send test notification"
            description="Verify notifications reach this device"
            control={
              <Button variant="outline" size="sm" onClick={handleTest}>
                <Send size={12} /> Send test
              </Button>
            }
          />

          {/* Per-priority toggles */}
          <div
            style={{
              margin: 'var(--sp-4) 0',
              padding: 'var(--sp-3)',
              background: 'var(--soft)',
              borderRadius: 'var(--radius)',
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: 'var(--muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                fontWeight: 600,
                marginBottom: 8,
              }}
            >
              Notify by priority
            </div>

            <SettingRow
              label="🔴 Urgent"
              description="Emails AI marks as urgent"
              control={
                <Toggle
                  checked={settings.notify_priority_urgent !== false}
                  onChange={(v) => updateSetting('notify_priority_urgent', v)}
                />
              }
            />
            <SettingRow
              label="🟠 High"
              description="High priority emails"
              control={
                <Toggle
                  checked={settings.notify_priority_high !== false}
                  onChange={(v) => updateSetting('notify_priority_high', v)}
                />
              }
            />
            <SettingRow
              label="📧 Normal"
              description="Regular emails"
              control={
                <Toggle
                  checked={settings.notify_priority_normal === true}
                  onChange={(v) => updateSetting('notify_priority_normal', v)}
                />
              }
            />
            <SettingRow
              label="🔵 Low"
              description="Low priority emails"
              control={
                <Toggle
                  checked={settings.notify_priority_low === true}
                  onChange={(v) => updateSetting('notify_priority_low', v)}
                />
              }
            />
            <SettingRow
              label="🏷️ Promotional"
              description="Marketing and promotional emails"
              control={
                <Toggle
                  checked={settings.notify_priority_promotional === true}
                  onChange={(v) => updateSetting('notify_priority_promotional', v)}
                />
              }
            />
          </div>

          {/* Other triggers */}
          <div
            style={{
              margin: 'var(--sp-4) 0',
              padding: 'var(--sp-3)',
              background: 'var(--soft)',
              borderRadius: 'var(--radius)',
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: 'var(--muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                fontWeight: 600,
                marginBottom: 8,
              }}
            >
              Other triggers
            </div>

            <SettingRow
              label="Snoozed emails resurfacing"
              control={
                <Toggle
                  checked={settings.notify_snooze_resurface !== false}
                  onChange={(v) => updateSetting('notify_snooze_resurface', v)}
                />
              }
            />
            <SettingRow
              label="Bills due tomorrow"
              control={
                <Toggle
                  checked={settings.notify_bill_due !== false}
                  onChange={(v) => updateSetting('notify_bill_due', v)}
                />
              }
            />
            <SettingRow
              label="Morning digest"
              control={
                <Toggle
                  checked={settings.notify_morning_digest !== false}
                  onChange={(v) => updateSetting('notify_morning_digest', v)}
                />
              }
            />
            <SettingRow
              label="Evening digest"
              control={
                <Toggle
                  checked={settings.notify_evening_digest !== false}
                  onChange={(v) => updateSetting('notify_evening_digest', v)}
                />
              }
            />
          </div>

          {/* Do Not Disturb */}
          <div
            style={{
              margin: 'var(--sp-4) 0',
              padding: 'var(--sp-3)',
              background: 'var(--soft)',
              borderRadius: 'var(--radius)',
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: 'var(--muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                fontWeight: 600,
                marginBottom: 8,
              }}
            >
              Do not disturb
            </div>

            <SettingRow
              label="Enable quiet hours"
              description={
                settings.notify_dnd_enabled
                  ? `Silent from ${settings.notify_dnd_start || '22:00'} to ${settings.notify_dnd_end || '07:00'}`
                  : 'Off — notifications any time'
              }
              control={
                <Toggle
                  checked={settings.notify_dnd_enabled === true}
                  onChange={(v) => updateSetting('notify_dnd_enabled', v)}
                />
              }
            />

            {settings.notify_dnd_enabled && (
              <>
                <SettingRow
                  label="Start"
                  control={
                    <input
                      type="time"
                      className="time-input"
                      value={settings.notify_dnd_start || '22:00'}
                      onChange={(e) => updateSetting('notify_dnd_start', e.target.value)}
                    />
                  }
                />
                <SettingRow
                  label="End"
                  control={
                    <input
                      type="time"
                      className="time-input"
                      value={settings.notify_dnd_end || '07:00'}
                      onChange={(e) => updateSetting('notify_dnd_end', e.target.value)}
                    />
                  }
                />
              </>
            )}

            <SettingRow
              label="Silence for..."
              description={
                isSilenced
                  ? `Silent until ${new Date(settings.notify_manual_silence_until).toLocaleString()}`
                  : 'Temporarily silence all notifications'
              }
              control={
                isSilenced ? (
                  <Button variant="soft" size="sm" onClick={handleUnsilence}>
                    <Volume2 size={12} /> Unsilence
                  </Button>
                ) : (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Button variant="outline" size="sm" onClick={() => handleSilenceForHours(1)}>
                      1h
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleSilenceForHours(4)}>
                      4h
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleSilenceForHours(24)}>
                      Until tomorrow
                    </Button>
                  </div>
                )
              }
            />
          </div>
        </>
      )}
    </>
  )
}