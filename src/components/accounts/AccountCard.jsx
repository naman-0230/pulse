import { useState } from "react";
import { Mail, RefreshCw, Trash2 } from "lucide-react";
import Button from "../shared/Button";
import { relativeTime } from "../../lib/utils";

export default function AccountCard({
  account,
  onSync,
  onDelete,
  syncing,
}) {
  const [syncingThis, setSyncingThis] = useState(false);

  async function handleSync() {
    setSyncingThis(true);
    try {
      await onSync(account.id);
    } finally {
      setSyncingThis(false);
    }
  }

  const isActive = account.is_active;

  return (
    <div className="account-card">
      <div className="account-card-header">
        <div className="account-provider-icon">
          <Mail size={20} />
        </div>
        <div className="account-info">
          <div className="account-email">{account.email_address}</div>
          <div className="account-provider">{account.provider}</div>
        </div>
        <div className={`account-status ${isActive ? "is-active" : "is-inactive"}`}>
          <span className="account-status-dot" />
          {isActive ? "Active" : "Paused"}
        </div>
      </div>

      <div className="account-meta">
        <div className="account-meta-row">
          <span className="account-meta-label">Last synced</span>
          <span className="account-meta-value">
            {account.last_synced_at ? relativeTime(account.last_synced_at) : "Never"}
          </span>
        </div>
        <div className="account-meta-row">
          <span className="account-meta-label">Real-time</span>
          <span
            className="account-meta-value"
            style={{
              color: account.watch_active ? "var(--success)" : "var(--muted)",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: account.watch_active ? "var(--success)" : "var(--muted-2)",
                display: "inline-block",
              }}
            />
            {account.watch_active ? "Active" : "Off"}
          </span>
        </div>
      </div>

      <div className="account-actions">
        <Button
          variant="outline"
          size="sm"
          onClick={handleSync}
          disabled={syncingThis || syncing}
          fullWidth
        >
          <RefreshCw
            size={12}
            style={{
              animation: syncingThis ? "spin 1s linear infinite" : "none",
            }}
          />
          {syncingThis ? "Syncing..." : "Sync now"}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(account)}
          disabled={syncingThis || syncing}
          title="Disconnect account"
        >
          <Trash2 size={12} style={{ color: "var(--warn)" }} />
        </Button>
      </div>
    </div>
  );
}