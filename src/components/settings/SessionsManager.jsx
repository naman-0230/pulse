import { useEffect, useState } from "react";
import { Monitor, Smartphone, Trash2, Clock } from "lucide-react";
import { pulseApi } from "../../lib/api";
import { useToast } from "../shared/Toast";
import { useDialog } from "../shared/Dialog";
import Button from "../shared/Button";
import LoadingSpinner from "../shared/LoadingSpinner";
import { relativeTime } from "../../lib/utils";

function detectDeviceIcon(label) {
  if (!label) return Monitor;
  const l = label.toLowerCase();
  if (l.includes("android") || l.includes("iphone") || l.includes("ios") || l.includes("mobile")) {
    return Smartphone;
  }
  return Monitor;
}

export default function SessionsManager() {
  const toast = useToast();
  const dialog = useDialog();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [revoking, setRevoking] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const res = await pulseApi.getSessions();
      setSessions(res.sessions || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleRevoke(session) {
    const ok = await dialog.confirm({
      title: "Revoke this session?",
      message: `The device "${session.device_label || "Unknown"}" will be signed out immediately.`,
      confirmLabel: "Revoke",
      danger: true,
    });
    if (!ok) return;

    setRevoking(session.id);
    try {
      await pulseApi.revokeSession(session.id);
      toast.success("Session revoked");
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setRevoking(null);
    }
  }

  if (loading) return <LoadingSpinner />;

  if (sessions.length === 0) {
    return (
      <div style={{ color: "var(--muted)", fontSize: 13, fontStyle: "italic" }}>
        No active sessions found.
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {sessions.map((s) => {
        const Icon = detectDeviceIcon(s.device_label);
        return (
          <div
            key={s.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: 12,
              background: "var(--soft)",
              borderRadius: "var(--radius)",
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: "var(--paper)",
                border: "1px solid var(--line)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--ink-2)",
                flexShrink: 0,
              }}
            >
              <Icon size={16} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: "var(--ink)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {s.device_label || "Unknown device"}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: "var(--muted)",
                  marginTop: 2,
                  display: "flex",
                  gap: 8,
                  flexWrap: "wrap",
                }}
              >
                <span>
                  <Clock
                    size={10}
                    style={{ display: "inline", verticalAlign: "middle", marginRight: 3 }}
                  />
                  Last active {relativeTime(s.last_used_at)}
                </span>
                <span>· Signed in {relativeTime(s.created_at)}</span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleRevoke(s)}
              disabled={revoking === s.id}
              title="Revoke this session"
            >
              <Trash2 size={12} style={{ color: "var(--warn)" }} />
            </Button>
          </div>
        );
      })}
    </div>
  );
}