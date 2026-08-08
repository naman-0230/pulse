import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, ArrowRight } from "lucide-react";
import { pulseApi } from "../lib/api";
import { useToast } from "../components/shared/Toast";
import Button from "../components/shared/Button";
import DigestCard from "../components/dashboard/DigestCard";
import StatsGrid from "../components/dashboard/StatsGrid";
import UrgentList from "../components/dashboard/UrgentList";
import RecentEmails from "../components/dashboard/RecentEmails";

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "Working late";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Winding down";
}

export default function Dashboard() {
  const toast = useToast();
  const [digest, setDigest] = useState(null);
  const [urgent, setUrgent] = useState([]);
  const [recent, setRecent] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [digestRes, urgentRes, recentRes, statsRes] = await Promise.all([
        pulseApi.todayDigest().catch(() => null),
        pulseApi.listEmails({ priority: "urgent", limit: 5 }).catch(() => ({ emails: [] })),
        pulseApi.listEmails({ limit: 8 }).catch(() => ({ emails: [] })),
        pulseApi.processStats(7).catch(() => ({ emails: {}, stats: [] })),
      ]);

      setDigest(digestRes);
      setUrgent(urgentRes.emails || []);
      setRecent(recentRes.emails || []);
      setStats({
        total: statsRes.emails?.total || 0,
        processed: statsRes.emails?.processed || 0,
        pending: statsRes.emails?.pending || 0,
        urgent: urgentRes.emails?.length || 0,
      });
    } catch (err) {
      console.error(err);
      toast.error("Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleSync() {
    setSyncing(true);
    try {
      const syncRes = await pulseApi.syncAll(15);
      const newCount = syncRes.results.reduce(
        (acc, r) => acc + (r.newCount || 0),
        0
      );

      // Check pending count (includes older unprocessed)
const currentStats = await pulseApi.processStats(7);
const pendingCount = currentStats.emails?.pending || 0;

if (newCount > 0 || pendingCount > 0) {
  const totalToProcess = pendingCount;
  toast.info(
    newCount > 0
      ? `Synced ${newCount} new. Processing ${totalToProcess} email${totalToProcess === 1 ? "" : "s"}...`
      : `Processing ${totalToProcess} pending email${totalToProcess === 1 ? "" : "s"}...`
  );

  // Process ALL pending (new + old)
  await pulseApi.processPending(Math.min(totalToProcess, 50));

  // Regenerate digest
  await pulseApi.regenerateDigest();

  toast.success(`Done. ${totalToProcess} email${totalToProcess === 1 ? "" : "s"} processed.`);
} else {
  toast.info("You're up to date. Nothing to process.");
}

      await loadAll();
    } catch (err) {
      console.error(err);
      toast.error(`Sync failed: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <span className="eyebrow">Today</span>
          <h1 className="page-header-title">{greeting()}</h1>
          <p className="page-header-subtitle">
            Your inbox at a glance
          </p>
        </div>
        <div className="page-header-actions">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSync}
            disabled={syncing}
          >
            <RefreshCw
              size={13}
              style={{
                animation: syncing ? "spin 1s linear infinite" : "none",
              }}
            />
            {syncing ? "Syncing..." : "Sync inbox"}
          </Button>
        </div>
      </div>

      <div className="dashboard-grid">
        <DigestCard digest={digest} loading={loading} />
        <StatsGrid stats={stats} loading={loading} />
      </div>

      <div className="section-title">
        <h2>Urgent</h2>
        <Link
          to="/inbox?priority=urgent"
          className="section-title-action"
        >
          View all <ArrowRight size={12} style={{ display: "inline", verticalAlign: "middle" }} />
        </Link>
      </div>
      <UrgentList emails={urgent} loading={loading} />

      <div className="section-title">
        <h2>Recent activity</h2>
        <Link to="/inbox" className="section-title-action">
          Open inbox <ArrowRight size={12} style={{ display: "inline", verticalAlign: "middle" }} />
        </Link>
      </div>
      <RecentEmails emails={recent} loading={loading} />
    </>
  );
}