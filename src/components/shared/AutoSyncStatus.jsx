import { useEffect, useState } from "react";
import { RefreshCw, Pause, Play } from "lucide-react";
import { pulseApi } from "../../lib/api";
import { relativeTime } from "../../lib/utils";
import { invalidateThreads, invalidateDashboard } from "../../lib/cache";

export default function AutoSyncStatus({ compact = false }) {
  const [status, setStatus] = useState(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    load();
    const interval = setInterval(load, 30_000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  // Local ticker so "last synced 30s ago" updates without server call
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 10_000);
    return () => clearInterval(t);
  }, []);

  async function load() {
    try {
      const s = await pulseApi.autoSyncStatus();
      // If lastRunAt changed AND new emails were synced → invalidate cache
      if (
        status?.lastRunAt &&
        s.lastRunAt &&
        s.lastRunAt !== status.lastRunAt &&
        (s.lastRunResult?.totalNewEmails || 0) > 0
      ) {
        invalidateThreads();
        invalidateDashboard();
      }
      setStatus(s);
    } catch {
      // silent
    }
  }

  async function toggle() {
    try {
      if (status?.enabled) {
        await pulseApi.autoSyncStop();
      } else {
        await pulseApi.autoSyncStart(status?.intervalMinutes || 10);
      }
      await load();
    } catch (err) {
      console.error(err);
    }
  }

  if (!status) return null;

  const lastText = status.lastRunAt
    ? relativeTime(status.lastRunAt)
    : "never";

  if (compact) {
    return (
      <div className="autosync-compact" title={`Auto-sync: ${status.enabled ? "on" : "off"}`}>
        <span
          className={`autosync-dot ${status.enabled ? "is-on" : "is-off"} ${
            status.isRunning ? "is-running" : ""
          }`}
        />
        <span className="autosync-compact-text">
          {status.isRunning ? "Syncing..." : `Last: ${lastText}`}
        </span>
      </div>
    );
  }

  return (
    <div className="autosync-status">
      <div className="autosync-row">
        <span
          className={`autosync-dot ${status.enabled ? "is-on" : "is-off"} ${
            status.isRunning ? "is-running" : ""
          }`}
        />
        <div className="autosync-info">
          <div className="autosync-title">
            {status.enabled
              ? `Auto-sync every ${status.intervalMinutes} min`
              : "Auto-sync paused"}
          </div>
          <div className="autosync-meta">
            {status.isRunning ? (
              <>Syncing now...</>
            ) : (
              <>
                Last: {lastText}
                {status.lastRunResult?.totalNewEmails > 0 && (
                  <> · {status.lastRunResult.totalNewEmails} new</>
                )}
              </>
            )}
          </div>
        </div>
        <button
          className="autosync-toggle"
          onClick={toggle}
          title={status.enabled ? "Pause auto-sync" : "Resume auto-sync"}
        >
          {status.enabled ? <Pause size={12} /> : <Play size={12} />}
        </button>
      </div>
    </div>
  );
}