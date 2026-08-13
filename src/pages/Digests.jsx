import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { pulseApi } from "../lib/api";
import { useCachedFetch } from "../hooks/useCachedFetch";
import { cacheInvalidatePrefix } from "../lib/cache";
import { useToast } from "../components/shared/Toast";
import Button from "../components/shared/Button";
import LoadingSpinner from "../components/shared/LoadingSpinner";

const TABS = [
  { id: "evening", label: "Evening wrap-up" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
  { id: "history", label: "History" },
];

function StatCell({ label, value, tone }) {
  return (
    <div className="digest-stat">
      <span className={`digest-stat-value ${tone ? `is-${tone}` : ""}`}>{value}</span>
      <span className="digest-stat-label">{label}</span>
    </div>
  );
}

function DigestView({ tab }) {
  const toast = useToast();
  const [regenerating, setRegenerating] = useState(false);

  const cacheKey = `digest:${tab}`;
  const fetcher = () => {
    if (tab === "evening") return pulseApi.eveningDigest();
    if (tab === "weekly") return pulseApi.weeklyDigest();
    if (tab === "monthly") return pulseApi.monthlyDigest();
    return Promise.resolve(null);
  };

  const { data, loading } = useCachedFetch(cacheKey, fetcher);

  async function handleRegenerate() {
    setRegenerating(true);
    try {
      if (tab === "evening") await pulseApi.eveningDigest(true);
      else if (tab === "weekly") await pulseApi.weeklyDigest(true);
      else if (tab === "monthly") await pulseApi.monthlyDigest(true);
      cacheInvalidatePrefix("digest:");
      toast.success("Digest regenerated");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setRegenerating(false);
    }
  }

  if (loading) return <LoadingSpinner page />;
  if (!data) return <div className="digest-single-card">No data.</div>;

  const info = data.data || {};
  const totals = info.totals || {};

  return (
    <div className="digest-single-card">
      <div className="digest-single-header">
        <div>
          <div className="digest-single-title">
            {tab === "evening" && "Today's wrap-up"}
            {tab === "weekly" && "This week"}
            {tab === "monthly" && "This month"}
          </div>
          <div className="digest-single-period">
            {data.period_start === data.period_end
              ? data.period_start
              : `${data.period_start} → ${data.period_end}`}
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRegenerate}
          disabled={regenerating}
        >
          <RefreshCw
            size={13}
            style={{ animation: regenerating ? "spin 1s linear infinite" : "none" }}
          />
          Regenerate
        </Button>
      </div>

      <p className="digest-single-summary">{data.summary}</p>

      {tab === "evening" && (
        <>
          <div className="digest-stats-row">
            <StatCell label="Arrived" value={info.arrived || 0} />
            <StatCell label="Urgent" value={info.urgent_count || 0} tone="urgent" />
            <StatCell label="Replies sent" value={info.replies_sent || 0} tone="success" />
            <StatCell label="Archived" value={info.archived || 0} />
            <StatCell label="Pushed" value={info.pushed_to_daybook || 0} />
          </div>
          {info.pending?.length > 0 && (
            <div className="digest-section">
              <div className="digest-section-title">Still pending action</div>
              {info.pending.map((p) => (
                <div key={p.id} className="digest-sender-row">
                  <span className="digest-sender-row-name">
                    {p.from_name || p.from_email} — {p.subject}
                  </span>
                  <span className="digest-sender-row-count">{p.ai_priority}</span>
                </div>
              ))}
            </div>
          )}
          {info.tomorrow_events?.length > 0 && (
            <div className="digest-section">
              <div className="digest-section-title">Tomorrow</div>
              {info.tomorrow_events.map((e, i) => (
                <div key={i} className="digest-sender-row">
                  <span className="digest-sender-row-name">
                    {e.title}
                    {e.time && ` at ${e.time}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {(tab === "weekly" || tab === "monthly") && (
        <>
          <div className="digest-stats-row">
            <StatCell label="Total" value={totals.total || 0} />
            <StatCell label="Urgent" value={totals.urgent || 0} tone="urgent" />
            <StatCell label="Replied" value={totals.replied || 0} tone="success" />
            <StatCell label="Archived" value={totals.archived || 0} />
            {tab === "monthly" && (
              <StatCell label="Senders" value={totals.unique_senders || 0} />
            )}
          </div>

          {(info.vsPreviousWeek !== undefined || info.vsPreviousMonth !== undefined) && (
            <div className="digest-section">
              <div className="digest-section-title">Comparison</div>
              <span
                className={`digest-delta is-${
                  (info.vsPreviousWeek ?? info.vsPreviousMonth) > 0 ? "up" : 
                  (info.vsPreviousWeek ?? info.vsPreviousMonth) < 0 ? "down" : "neutral"
                }`}
              >
                {(info.vsPreviousWeek ?? info.vsPreviousMonth) > 0 ? "↑" : "↓"}{" "}
                {Math.abs(info.vsPreviousWeek ?? info.vsPreviousMonth)}% vs previous {tab === "weekly" ? "week" : "month"}
              </span>
            </div>
          )}

          {info.topSenders?.length > 0 && (
            <div className="digest-section">
              <div className="digest-section-title">Top senders</div>
              {info.topSenders.slice(0, 5).map((s, i) => (
                <div key={i} className="digest-sender-row">
                  <span className="digest-sender-row-name">{s.sender}</span>
                  <span className="digest-sender-row-count">{s.count}</span>
                </div>
              ))}
            </div>
          )}

          {info.byCategory?.length > 0 && (
            <div className="digest-section">
              <div className="digest-section-title">By category</div>
              {info.byCategory.slice(0, 6).map((c, i) => (
                <div key={i} className="digest-sender-row">
                  <span className="digest-sender-row-name" style={{ textTransform: "capitalize" }}>{c.ai_category}</span>
                  <span className="digest-sender-row-count">{c.count}</span>
                </div>
              ))}
            </div>
          )}

          {tab === "monthly" && info.finance && info.finance.total_billed && (
            <div className="digest-section">
              <div className="digest-section-title">Financial activity</div>
              <div className="digest-sender-row">
                <span className="digest-sender-row-name">Total billed detected</span>
                <span className="digest-sender-row-count">
                  {Number(info.finance.total_billed).toFixed(2)}
                </span>
              </div>
              <div className="digest-sender-row">
                <span className="digest-sender-row-name">Bills</span>
                <span className="digest-sender-row-count">{info.finance.bills || 0}</span>
              </div>
              <div className="digest-sender-row">
                <span className="digest-sender-row-name">Receipts</span>
                <span className="digest-sender-row-count">{info.finance.receipts || 0}</span>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function HistoryView() {
  const { data, loading } = useCachedFetch("digest:history", () =>
    pulseApi.listDigestsByType("", 30)
  );
  const digests = data?.digests || [];

  if (loading) return <LoadingSpinner page />;
  if (digests.length === 0) return <div className="digest-single-card">No digests yet.</div>;

  return (
    <div>
      {digests.map((d) => (
        <div key={d.id} className="digest-single-card">
          <div className="digest-single-header">
            <div>
              <div className="digest-single-title" style={{ textTransform: "capitalize" }}>
                {d.digest_type}
              </div>
              <div className="digest-single-period">
                {d.period_start === d.period_end ? d.period_start : `${d.period_start} → ${d.period_end}`}
              </div>
            </div>
          </div>
          <p style={{ fontSize: 14, color: "var(--ink-2)", lineHeight: 1.6 }}>
            {d.summary}
          </p>
          <div style={{ display: "flex", gap: 12, marginTop: 12, fontSize: 12, color: "var(--muted)" }}>
            <span>Total: {d.total_count}</span>
            <span>Urgent: {d.urgent_count}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Digests() {
  const [tab, setTab] = useState("evening");

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <span className="eyebrow">Overview</span>
          <h1 className="page-header-title">Digests</h1>
          <p className="page-header-subtitle">
            Different views of your inbox over time
          </p>
        </div>
      </div>

      <div className="digest-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`digest-tab ${tab === t.id ? "is-active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "history" ? <HistoryView /> : <DigestView tab={tab} />}
    </>
  );
}