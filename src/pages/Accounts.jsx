import { useEffect, useState, useCallback } from "react";
import { RefreshCw } from "lucide-react";
import { pulseApi } from "../lib/api";
import { useToast } from "../components/shared/Toast";
import Button from "../components/shared/Button";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import EmptyState from "../components/shared/EmptyState";
import AccountCard from "../components/accounts/AccountCard";
import AddAccountCard from "../components/accounts/AddAccountCard";
import ConfirmDialog from "../components/accounts/ConfirmDialog";
import { Mail } from "lucide-react";

export default function Accounts() {
  const toast = useToast();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncingAll, setSyncingAll] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await pulseApi.listAccounts();
      setAccounts(res.accounts || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load accounts");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  // Poll while a new account may be connecting in a popup
  useEffect(() => {
    if (!connecting) return;
    const interval = setInterval(async () => {
      try {
        const res = await pulseApi.listAccounts();
        if ((res.accounts || []).length !== accounts.length) {
          setAccounts(res.accounts || []);
          setConnecting(false);
          toast.success("Account connected");
        }
      } catch {
        // ignore
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [connecting, accounts.length, toast]);

  async function handleConnect() {
    try {
      const res = await pulseApi.connectAccountUrl();
      const popup = window.open(
        res.url,
        "pulse-oauth",
        "width=600,height=700,left=200,top=100"
      );
      if (!popup) {
        toast.error("Popup blocked. Allow popups for this site.");
        return;
      }
      setConnecting(true);
      toast.info("Sign in with the Google account you want to connect");
    } catch (err) {
      toast.error(`Failed to start connection: ${err.message}`);
    }
  }

  async function handleSyncAccount(accountId) {
    try {
      const res = await pulseApi.syncAccount(accountId, 15);
      const newCount = res.newCount || 0;
      if (newCount > 0) {
        await pulseApi.processPending(newCount);
        toast.success(
          `${newCount} new email${newCount === 1 ? "" : "s"} synced`
        );
      } else {
        toast.info("No new emails");
      }
      await load();
    } catch (err) {
      toast.error(`Sync failed: ${err.message}`);
    }
  }

  async function handleSyncAll() {
    setSyncingAll(true);
    try {
      const res = await pulseApi.syncAll(15);
      const total = res.results.reduce(
        (acc, r) => acc + (r.newCount || 0),
        0
      );
      if (total > 0) {
        await pulseApi.processPending(total);
        toast.success(`${total} new email${total === 1 ? "" : "s"} synced`);
      } else {
        toast.info("You're up to date on all accounts");
      }
      await load();
    } catch (err) {
      toast.error(`Sync all failed: ${err.message}`);
    } finally {
      setSyncingAll(false);
    }
  }

  async function handleDelete(account) {
    setConfirmDelete(null);
    try {
      await pulseApi.disconnectAccount(account.id);
      toast.success(`${account.email_address} disconnected`);
      await load();
    } catch (err) {
      toast.error(`Disconnect failed: ${err.message}`);
    }
  }

  const activeCount = accounts.filter((a) => a.is_active).length;

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <span className="eyebrow">Connected inboxes</span>
          <h1 className="page-header-title">Accounts</h1>
          <p className="page-header-subtitle">
            Manage your Gmail connections
          </p>
        </div>
        {accounts.length > 0 && (
          <div className="page-header-actions">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSyncAll}
              disabled={syncingAll}
            >
              <RefreshCw
                size={13}
                style={{
                  animation: syncingAll ? "spin 1s linear infinite" : "none",
                }}
              />
              {syncingAll ? "Syncing all..." : "Sync all"}
            </Button>
          </div>
        )}
      </div>

      {loading ? (
        <LoadingSpinner page size="lg" />
      ) : (
        <>
          {accounts.length > 0 && (
            <div className="accounts-summary">
              <div className="accounts-summary-stat">
                <span className="accounts-summary-value">
                  {accounts.length}
                </span>
                <span className="accounts-summary-label">Connected</span>
              </div>
              <div className="accounts-summary-divider" />
              <div className="accounts-summary-stat">
                <span className="accounts-summary-value">{activeCount}</span>
                <span className="accounts-summary-label">Active</span>
              </div>
            </div>
          )}

          {accounts.length === 0 ? (
            <EmptyState
              icon={Mail}
              title="No accounts connected"
              description="Connect your first Gmail account to start using Pulse."
              action={
                <Button variant="accent" onClick={handleConnect}>
                  Connect Gmail
                </Button>
              }
            />
          ) : (
            <div className="accounts-grid stagger">
              {accounts.map((acc) => (
                <AccountCard
                  key={acc.id}
                  account={acc}
                  onSync={handleSyncAccount}
                  onDelete={setConfirmDelete}
                  syncing={syncingAll}
                />
              ))}
              <AddAccountCard
                onClick={handleConnect}
                disabled={connecting}
              />
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={!!confirmDelete}
        title="Disconnect this account?"
        message={
          confirmDelete
            ? `Pulse will stop syncing emails from ${confirmDelete.email_address}. Existing emails in your database will remain but no new ones will be fetched.`
            : ""
        }
        confirmLabel="Disconnect"
        cancelLabel="Cancel"
        onConfirm={() => handleDelete(confirmDelete)}
        onCancel={() => setConfirmDelete(null)}
        danger
      />
    </>
  );
}