import { useState, useCallback } from "react";
import { useCachedFetch } from "../hooks/useCachedFetch";
import { invalidateThreads, invalidateDashboard } from "../lib/cache";
import { Link } from "react-router-dom";
import { RefreshCw, ArrowRight } from "lucide-react";
import { pulseApi } from "../lib/api";
import { useToast } from "../components/shared/Toast";
import Button from "../components/shared/Button";
import DigestCard from "../components/dashboard/DigestCard";
import StatsGrid from "../components/dashboard/StatsGrid";
import UrgentList from "../components/dashboard/UrgentList";
import RecentEmails from "../components/dashboard/RecentEmails";
import NudgeBanner from "../components/dashboard/NudgeBanner";
import QuickQueries from "../components/dashboard/QuickQueries";
import UsageWarningBanner from "../components/dashboard/UsageWarningBanner";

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
  const [syncing, setSyncing] = useState(false);

  // Show evening digest after 5pm, morning digest before
  const hour = new Date().getHours();
  const showEvening = hour >= 17;
  const digestKey = showEvening ? "dashboard:digest:evening" : "dashboard:digest:today";
  const digestFetcher = showEvening 
    ? () => pulseApi.eveningDigest().catch(() => pulseApi.todayDigest())
    : () => pulseApi.todayDigest();
  
  const { data: digest, loading: loadingDigest } = useCachedFetch(
    digestKey,
    digestFetcher
  );

  const { data: urgentData, loading: loadingUrgent } = useCachedFetch(
    "dashboard:urgent",
    () => pulseApi.listEmails({ priority: "urgent", limit: 5 })
  );

  const { data: recentData, loading: loadingRecent } = useCachedFetch(
    "dashboard:recent",
    () => pulseApi.listEmails({ limit: 8 })
  );

  const { data: statsRes, loading: loadingStats } = useCachedFetch(
    "dashboard:stats",
    () => pulseApi.processStats(7)
  );

  const urgent = urgentData?.emails || [];
  const recent = recentData?.emails || [];
  const stats = {
    total: statsRes?.emails?.total || 0,
    processed: statsRes?.emails?.processed || 0,
    pending: statsRes?.emails?.pending || 0,
    urgent: urgent.length,
  };
  const loading = loadingDigest || loadingUrgent || loadingRecent || loadingStats;

  async function handleSync() {
    setSyncing(true);
    try {
      const syncRes = await pulseApi.syncAll(15);
      const newCount = syncRes.results.reduce(
        (acc, r) => acc + (r.newCount || 0),
        0
      );

      if (newCount > 0) {
        toast.info(`Synced ${newCount} new. Processing...`);
        await pulseApi.processPending(newCount);
        await pulseApi.regenerateDigest();
        toast.success(`Ready. ${newCount} new email${newCount === 1 ? "" : "s"} processed.`);
        invalidateThreads();
        invalidateDashboard();
      } else {
        toast.info("You're up to date. No new emails.");
      }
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
          {stats.pending > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                setSyncing(true);
                try {
                  const res = await pulseApi.processPending(50);
                  toast.success(`Processed ${res.succeeded} pending emails`);
                  invalidateThreads();
                  invalidateDashboard();
                } catch (err) {
                  toast.error(err.message);
                } finally {
                  setSyncing(false);
                }
              }}
              disabled={syncing}
            >
              Process {stats.pending} pending
            </Button>
          )}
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
      
      <UsageWarningBanner />
      <NudgeBanner />
      <QuickQueries />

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