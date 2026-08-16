import { useEffect, useState } from "react";
import {
  Shield,
  Bell,
  Filter,
  Sparkles,
  Activity,
  AlertTriangle,
  Check,
  RefreshCw,
} from "lucide-react";
import { pulseApi } from "../lib/api";
import { invalidateSettings } from "../lib/cache";
import { useToast } from "../components/shared/Toast";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import Button from "../components/shared/Button";
import Toggle from "../components/shared/Toggle";
import SettingsSection from "../components/settings/SettingsSection";
import SettingRow from "../components/settings/SettingRow";
import PrivacyModeSelector from "../components/settings/PrivacyModeSelector";
import UsageStatsCard from "../components/settings/UsageStatsCard";
import { triggerInstall, isRunningAsPWA } from "../lib/pwa";
import NotificationSettings from "../components/settings/NotificationSettings";
import { useDialog } from "../components/shared/Dialog";
import { ShieldCheck } from "lucide-react";
import SessionsManager from "../components/settings/SessionsManager";
import SecurityLog from "../components/settings/SecurityLog";
import CustomDropdown from "../components/shared/CustomDropdown";

const SECTIONS = [
  { id: "privacy", label: "Privacy", icon: Shield },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "autosync", label: "Auto-sync", icon: RefreshCw },
  { id: "processing", label: "Processing", icon: Filter },
  { id: "digest", label: "Digest", icon: Bell },
  { id: "usage", label: "AI Usage", icon: Activity },
  { id: "security", label: "Security", icon: ShieldCheck },
  { id: "app", label: "App", icon: Sparkles },
  { id: "danger", label: "Danger zone", icon: AlertTriangle },
];

export default function Settings() {
  const toast = useToast();
  const dialog = useDialog();
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
    const [autoSync, setAutoSync] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedRecently, setSavedRecently] = useState(false);
  const [activeSection, setActiveSection] = useState("privacy");

  useEffect(() => {
    loadSettings();
  }, []);

    async function loadSettings() {
    setLoading(true);
    try {
      const [res, syncRes] = await Promise.all([
        pulseApi.getSettings(),
        pulseApi.autoSyncStatus().catch(() => null),
      ]);
      setSettings(res.settings || {});
      setAutoSync(syncRes);
    } catch (err) {
      toast.error("Failed to load settings");
    } finally {
      setLoading(false);
    }
  }

  async function updateSetting(key, value) {
    // Optimistic update
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSaving(true);
    try {
      await pulseApi.updateSetting(key, value);
      setSavedRecently(true);
      setTimeout(() => setSavedRecently(false), 1500);
    } catch (err) {
      toast.error(`Failed to save: ${err.message}`);
      // Rollback
      loadSettings();
    } finally {
      setSaving(false);
    }
  }

    async function updateAutoSyncInterval(minutes) {
    try {
      const res = await pulseApi.autoSyncSetInterval(minutes);
      setAutoSync(res);
      setSavedRecently(true);
      setTimeout(() => setSavedRecently(false), 1500);
    } catch (err) {
      toast.error(`Failed: ${err.message}`);
    }
  }

  async function toggleAutoSync(enabled) {
    try {
      if (enabled) {
        await pulseApi.autoSyncStart(autoSync?.intervalMinutes || 10);
      } else {
        await pulseApi.autoSyncStop();
      }
      const status = await pulseApi.autoSyncStatus();
      setAutoSync(status);
      setSavedRecently(true);
      setTimeout(() => setSavedRecently(false), 1500);
    } catch (err) {
      toast.error(`Failed: ${err.message}`);
    }
  }

  async function runSyncNow() {
    toast.info("Running sync...");
    try {
      const res = await pulseApi.autoSyncRun();
      if (res.skipped) {
        toast.info("Already running");
      } else if (res.totalNewEmails > 0) {
        toast.success(`${res.totalNewEmails} new emails synced`);
      } else {
        toast.info("You're up to date");
      }
      const status = await pulseApi.autoSyncStatus();
      setAutoSync(status);
    } catch (err) {
      toast.error(err.message);
    }
  }

  function scrollToSection(id) {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  async function handleReprocessAll() {
    const ok = await dialog.confirm({
      title: "Re-process all emails?",
      message: "AI will run on every email again. This may take a while and use significant tokens.",
      confirmLabel: "Re-process",
    });
    if (!ok) return;
    toast.info("Re-processing all emails... this may take several minutes.");
    // Backend endpoint would need to be added; for now just trigger pending
    try {
      const res = await pulseApi.processPending(100);
      toast.success(`Processed ${res.succeeded} emails.`);
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleClearProcessed() {
    const ok = await dialog.confirm({
      title: "Clear AI data?",
      message: "All AI-generated summaries, categories, and tasks will be removed. Raw emails are kept. Emails will be marked pending.",
      confirmLabel: "Clear",
      danger: true,
    });
    if (!ok) return;
    toast.info("This feature will be added later.");
  }

  if (loading) {
    return <LoadingSpinner page size="lg" />;
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <span className="eyebrow">Preferences</span>
          <h1 className="page-header-title">Settings</h1>
          <p className="page-header-subtitle">
            Control how Pulse behaves
          </p>
        </div>
      </div>

      <div className="settings-layout">
        <aside className="settings-nav">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              className={`settings-nav-link ${
                activeSection === s.id ? "is-active" : ""
              }`}
              onClick={() => scrollToSection(s.id)}
            >
              <s.icon size={13} />
              {s.label}
            </button>
          ))}
        </aside>

        <div className="settings-content">
          {/* ─── Privacy ─── */}
          <SettingsSection
            id="privacy"
            icon={Shield}
            title="Privacy Mode"
            description="Control how much of your email content is sent to the AI provider."
          >
            <PrivacyModeSelector
              value={settings.privacy_mode || "balanced"}
              onChange={(v) => updateSetting("privacy_mode", v)}
            />

            <div style={{ marginTop: "var(--sp-5)" }}>
              <SettingRow
                label="Financial email filter"
                description="Strip sensitive financial numbers before sending to AI"
                control={
                  <Toggle
                    checked={settings.financial_filter !== false}
                    onChange={(v) => updateSetting("financial_filter", v)}
                  />
                }
              />
            </div>
          </SettingsSection>

          {/* ─── Notifications ─── */}
          <SettingsSection
            id="notifications"
            icon={Bell}
            title="Notifications"
            description="Push alerts for urgent emails, digests, and reminders."
          >
            <NotificationSettings
              settings={settings}
              updateSetting={updateSetting}
            />
          </SettingsSection>

          {/* ─── Auto-sync ─── */}
          <SettingsSection
            id="autosync"
            icon={RefreshCw}
            title="Auto-sync"
            description="Automatically check Gmail for new emails in the background."
          >
            <SettingRow
              label="Enable auto-sync"
              description={
                autoSync?.enabled
                  ? `Running every ${autoSync.intervalMinutes} minutes`
                  : "Currently paused"
              }
              control={
                <Toggle
                  checked={autoSync?.enabled || false}
                  onChange={toggleAutoSync}
                />
              }
            />
            <SettingRow
              label="Sync interval"
              description="How often to check for new emails"
              control={
                <CustomDropdown
                  value={autoSync?.intervalMinutes || 10}
                  onChange={(v) => updateAutoSyncInterval(v)}
                  width={140}
                  disabled={!autoSync?.enabled}
                  options={[
                    { value: 5, label: "5 minutes", hint: "very frequent" },
                    { value: 10, label: "10 minutes", hint: "default" },
                    { value: 15, label: "15 minutes" },
                    { value: 30, label: "30 minutes" },
                    { value: 60, label: "1 hour", hint: "battery-friendly" },
                  ]}
                />
              }
            />
            <SettingRow
              label="Sync now"
              description="Trigger a sync immediately without waiting"
              control={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={runSyncNow}
                  disabled={autoSync?.isRunning}
                >
                  <RefreshCw
                    size={12}
                    style={{
                      animation: autoSync?.isRunning
                        ? "spin 1s linear infinite"
                        : "none",
                    }}
                  />
                  {autoSync?.isRunning ? "Running..." : "Run now"}
                </Button>
              }
            />
            {autoSync?.lastRunResult && (
              <div
                style={{
                  marginTop: "var(--sp-3)",
                  padding: "var(--sp-3)",
                  background: "var(--soft)",
                  borderRadius: "var(--radius)",
                  fontSize: 12,
                  color: "var(--muted)",
                }}
              >
                <div style={{ fontWeight: 600, color: "var(--ink)", marginBottom: 4 }}>
                  Last run
                </div>
                <div>
                  {autoSync.totalRuns} total runs · {autoSync.totalNewEmails}{" "}
                  emails synced · {autoSync.totalErrors} errors
                </div>
              </div>
            )}
          </SettingsSection>

          {/* ─── Processing ─── */}
          <SettingsSection
            id="processing"
            icon={Sparkles}
            title="AI Processing"
            description="Automatic actions when new emails arrive."
          >
            <SettingRow
              label="Auto-extract tasks"
              description="AI creates tasks from actionable emails"
              control={
                <Toggle
                  checked={settings.auto_extract_tasks !== false}
                  onChange={(v) => updateSetting("auto_extract_tasks", v)}
                />
              }
            />
            <SettingRow
              label="Auto-extract events"
              description="AI creates calendar events from emails with dates"
              control={
                <Toggle
                  checked={settings.auto_extract_events !== false}
                  onChange={(v) => updateSetting("auto_extract_events", v)}
                />
              }
            />

            <SettingRow
              label="Auto-push tasks to Daybook"
              description="Extracted tasks automatically push to Daybook after AI processing (no manual click)"
              control={
                <Toggle
                  checked={settings.auto_push_tasks === true}
                  onChange={(v) => updateSetting("auto_push_tasks", v)}
                />
              }
            />
          </SettingsSection>

          {/* ─── Digest ─── */}
          <SettingsSection
            id="digest"
            icon={Bell}
            title="Daily Digest"
            description="Morning briefing + evening wrap-up. Times are in your local timezone."
          >
              <SettingRow
              label="Your timezone"
              description="Used to schedule digests at the right local time"
              control={
                <CustomDropdown
                  value={settings.user_timezone || "Asia/Kolkata"}
                  onChange={(v) => updateSetting("user_timezone", v)}
                  width={220}
                  options={[
                    { value: "Asia/Kolkata", label: "India (IST)", hint: "Asia/Kolkata" },
                    { value: "UTC", label: "UTC" },
                    { value: "America/New_York", label: "US Eastern", hint: "America/New_York" },
                    { value: "America/Chicago", label: "US Central", hint: "America/Chicago" },
                    { value: "America/Los_Angeles", label: "US Pacific", hint: "America/Los_Angeles" },
                    { value: "Europe/London", label: "London" },
                    { value: "Europe/Berlin", label: "Berlin" },
                    { value: "Europe/Paris", label: "Paris" },
                    { value: "Asia/Singapore", label: "Singapore" },
                    { value: "Asia/Tokyo", label: "Tokyo" },
                    { value: "Asia/Dubai", label: "Dubai" },
                    { value: "Australia/Sydney", label: "Sydney" },
                  ]}
                />
              }
            />
            <SettingRow
              label="Morning digest time"
              description="When to send your morning briefing"
              control={
                <CustomDropdown
                  value={settings.digest_morning_hour ?? 8}
                  onChange={(v) => updateSetting("digest_morning_hour", v)}
                  width={140}
                  options={Array.from({ length: 24 }, (_, i) => ({
                    value: i,
                    label: `${i.toString().padStart(2, "0")}:00`,
                    hint: i < 12 ? "morning" : i < 17 ? "afternoon" : "evening",
                  }))}
                />
              }
            />
            <SettingRow
              label="Evening digest time"
              description="When to send your evening wrap-up"
              control={
                <CustomDropdown
                  value={settings.digest_evening_hour ?? 20}
                  onChange={(v) => updateSetting("digest_evening_hour", v)}
                  width={140}
                  options={Array.from({ length: 24 }, (_, i) => ({
                    value: i,
                    label: `${i.toString().padStart(2, "0")}:00`,
                    hint: i < 12 ? "morning" : i < 17 ? "afternoon" : "evening",
                  }))}
                />
              }
            />
            <SettingRow
              label="Notify only for urgent"
              description="Push notifications only for urgent emails (when notifications are enabled)"
              control={
                <Toggle
                  checked={settings.notification_urgent_only === true}
                  onChange={(v) => updateSetting("notification_urgent_only", v)}
                />
              }
            />
          </SettingsSection>

          {/* ─── Usage ─── */}
          <SettingsSection
            id="usage"
            icon={Activity}
            title="AI Usage & Cost Control"
            description="How much AI processing you've used and how to control it."
          >
            <SettingRow
              label="Budget mode"
              description="Always use the fast model (5x cheaper, slight quality reduction). Useful for high-volume days."
              control={
                <Toggle
                  checked={settings.budget_mode === true}
                  onChange={(v) => updateSetting("budget_mode", v)}
                />
              }
            />
            <div style={{ marginTop: "var(--sp-4)" }}>
              <UsageStatsCard />
            </div>
          </SettingsSection>

          {/* ─── App ─── */}
          <SettingsSection
            id="app"
            icon={Sparkles}
            title="App"
            description="Install Pulse as a native app on your device."
          >
            <SettingRow
              label="Install to home screen"
              description={
                isRunningAsPWA()
                  ? "Pulse is already installed and running as an app."
                  : "Faster access, works offline, feels native."
              }
              control={
                <Button
                  variant="accent"
                  size="sm"
                  onClick={async () => {
                    const res = await triggerInstall();
                    if (res.outcome === "unavailable") {
                      dialog.alert({
                        title: "Install not available",
                        message: "Use your browser menu → 'Install Pulse' or 'Add to Home Screen' instead.",
                      });
                    }
                  }}
                  disabled={isRunningAsPWA()}
                >
                  {isRunningAsPWA() ? "Installed" : "Install"}
                </Button>
              }
            />
          </SettingsSection>

          {/* ─── Security ─── */}
          <SettingsSection
            id="security"
            icon={ShieldCheck}
            title="Security"
            description="Manage active sessions and review security events."
          >
            <div style={{ marginBottom: "var(--sp-5)" }}>
              <div
                style={{
                  fontSize: 11,
                  color: "var(--muted)",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  fontWeight: 600,
                  marginBottom: 8,
                }}
              >
                Active sessions
              </div>
              <SessionsManager />
            </div>

            <div>
              <div
                style={{
                  fontSize: 11,
                  color: "var(--muted)",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  fontWeight: 600,
                  marginBottom: 8,
                }}
              >
                Recent security events
              </div>
              <SecurityLog />
            </div>
          </SettingsSection>

          {/* ─── Danger ─── */}
          <SettingsSection
            id="danger"
            icon={AlertTriangle}
            title="Danger zone"
            description="These actions can not be easily undone."
            danger
          >
            <SettingRow
              label="Re-process pending emails"
              description="Run AI on all emails that haven't been processed"
              control={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleReprocessAll}
                >
                  Process pending
                </Button>
              }
            />
            <SettingRow
              label="Clear AI data"
              description="Remove all AI-generated summaries, categories, and tasks (raw emails kept)"
              control={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearProcessed}
                  style={{ color: "var(--warn)", borderColor: "var(--warn)" }}
                >
                  Clear
                </Button>
              }
            />
                        <SettingRow
              label="Export all Pulse data"
              description="Download emails, threads, settings, rules, topics, digests as JSON"
              control={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    try {
                      toast.info("Generating backup...");
                      await pulseApi.exportBackup();
                      toast.success("Backup downloaded");
                    } catch (err) {
                      toast.error(err.message);
                    }
                  }}
                >
                  Export
                </Button>
              }
            />
            <SettingRow
              label="Data retention"
              description={
                (settings.data_retention_months || 0) > 0
                  ? `Auto-delete emails older than ${settings.data_retention_months} months (runs monthly)`
                  : "Keep all emails forever (no auto-deletion)"
              }
              control={
                <CustomDropdown
                  value={settings.data_retention_months ?? 0}
                  onChange={(v) => updateSetting("data_retention_months", v)}
                  width={160}
                  options={[
                    { value: 0, label: "Keep forever" },
                    { value: 3, label: "3 months" },
                    { value: 6, label: "6 months" },
                    { value: 12, label: "12 months" },
                    { value: 24, label: "24 months" },
                  ]}
                />
              }
            />
          </SettingsSection>
        </div>
      </div>

      {savedRecently && (
        <div className="settings-save-indicator">
          <Check size={12} /> Saved
        </div>
      )}
    </>
  );
}