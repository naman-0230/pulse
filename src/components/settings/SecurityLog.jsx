import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Info,
  ShieldAlert,
  User,
  Ban,
  Lock,
} from "lucide-react";
import { pulseApi } from "../../lib/api";
import LoadingSpinner from "../shared/LoadingSpinner";
import { relativeTime } from "../../lib/utils";

const EVENT_META = {
  login_success: { icon: User, color: "var(--success)", label: "Login" },
  login_failed: { icon: Lock, color: "var(--warn)", label: "Login failed" },
  rate_limited: { icon: Ban, color: "var(--high)", label: "Rate limited" },
  cors_blocked: { icon: ShieldAlert, color: "var(--warn)", label: "CORS blocked" },
  setup_attempt_when_exists: {
    icon: ShieldAlert,
    color: "var(--warn)",
    label: "Setup attempt",
  },
  setup_wrong_token: {
    icon: ShieldAlert,
    color: "var(--warn)",
    label: "Bad setup token",
  },
  webhook_unauthorized: {
    icon: ShieldAlert,
    color: "var(--warn)",
    label: "Webhook unauthorized",
  },
};

function eventMeta(type) {
  return EVENT_META[type] || { icon: Info, color: "var(--muted)", label: type };
}

export default function SecurityLog() {
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  async function load() {
    setLoading(true);
    try {
      const [eventsRes, statsRes] = await Promise.all([
        pulseApi.getSecurityEvents(50),
        pulseApi.getSecurityStats(24),
      ]);
      setEvents(eventsRes.events || []);
      setStats(statsRes.stats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) return <LoadingSpinner />;

  const filtered =
    filter === "all"
      ? events
      : events.filter((e) => e.severity === filter);

  return (
    <div>
      {/* Stats row */}
      {stats && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
            gap: 8,
            marginBottom: 16,
            padding: 12,
            background: "var(--soft)",
            borderRadius: "var(--radius)",
          }}
        >
          <div>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: 22, fontWeight: 500, color: "var(--ink)" }}>
              {stats.total || 0}
            </div>
            <div style={{ fontSize: 10, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 }}>
              Total 24h
            </div>
          </div>
          <div>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: 22, fontWeight: 500, color: "var(--warn)" }}>
              {stats.critical || 0}
            </div>
            <div style={{ fontSize: 10, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 }}>
              Critical
            </div>
          </div>
          <div>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: 22, fontWeight: 500, color: "var(--high)" }}>
              {stats.warnings || 0}
            </div>
            <div style={{ fontSize: 10, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 }}>
              Warnings
            </div>
          </div>
          <div>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: 22, fontWeight: 500, color: "var(--ink)" }}>
              {stats.failed_logins || 0}
            </div>
            <div style={{ fontSize: 10, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 }}>
              Failed logins
            </div>
          </div>
          <div>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: 22, fontWeight: 500, color: "var(--ink)" }}>
              {stats.rate_limited || 0}
            </div>
            <div style={{ fontSize: 10, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 }}>
              Rate limited
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
        {["all", "info", "warn", "critical"].map((f) => (
          <button
            key={f}
            className={`filter-chip ${filter === f ? "is-active" : ""}`}
            onClick={() => setFilter(f)}
            style={{ textTransform: "capitalize" }}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Events list */}
      {filtered.length === 0 ? (
        <div style={{ color: "var(--muted)", fontSize: 13, padding: 16, textAlign: "center", fontStyle: "italic" }}>
          No events match this filter.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 400, overflowY: "auto" }}>
          {filtered.map((e) => {
            const meta = eventMeta(e.event_type);
            const Icon = meta.icon;
            return (
              <div
                key={e.id}
                style={{
                  display: "flex",
                  gap: 10,
                  padding: 10,
                  background: "var(--paper)",
                  border: "1px solid var(--line)",
                  borderRadius: "var(--radius-sm)",
                  borderLeft: `3px solid ${meta.color}`,
                  fontSize: 12,
                }}
              >
                <Icon size={14} style={{ color: meta.color, flexShrink: 0, marginTop: 2 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, color: "var(--ink)" }}>
                    {meta.label}
                  </div>
                  <div style={{ color: "var(--muted)", marginTop: 2, fontSize: 11 }}>
                    {e.ip_address || "?"}{e.path && ` · ${e.method} ${e.path}`}
                  </div>
                  {e.details && Object.keys(e.details).length > 0 && (
                    <div
                      style={{
                        color: "var(--muted)",
                        marginTop: 4,
                        fontSize: 11,
                        fontFamily: "var(--font-mono)",
                        wordBreak: "break-all",
                      }}
                    >
                      {JSON.stringify(e.details).slice(0, 200)}
                    </div>
                  )}
                </div>
                <div style={{ fontSize: 10, color: "var(--muted)", whiteSpace: "nowrap", flexShrink: 0 }}>
                  {relativeTime(e.created_at)}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}