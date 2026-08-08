import { useEffect, useState } from "react";
import { pulseApi } from "../../lib/api";
import LoadingSpinner from "../shared/LoadingSpinner";

function formatNumber(n) {
  if (!n) return "0";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

export default function UsageStatsCard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState(7);

  useEffect(() => {
    setLoading(true);
    pulseApi
      .processStats(period)
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [period]);

  if (loading) {
    return <LoadingSpinner page />;
  }

  const totals = (stats?.stats || []).reduce(
    (acc, row) => {
      acc.calls += Number(row.call_count) || 0;
      acc.tokens += Number(row.total_tokens) || 0;
      acc.failures += Number(row.failures) || 0;
      return acc;
    },
    { calls: 0, tokens: 0, failures: 0 }
  );

  return (
    <div>
      <div style={{ display: "flex", gap: 6, marginBottom: "var(--sp-4)" }}>
        {[1, 7, 30].map((d) => (
          <button
            key={d}
            className={`filter-chip ${period === d ? "is-active" : ""}`}
            onClick={() => setPeriod(d)}
          >
            Last {d} {d === 1 ? "day" : "days"}
          </button>
        ))}
      </div>

      <div className="usage-stats-grid">
        <div className="usage-stat">
          <span className="usage-stat-value">{formatNumber(totals.calls)}</span>
          <span className="usage-stat-label">AI calls</span>
        </div>
        <div className="usage-stat">
          <span className="usage-stat-value">{formatNumber(totals.tokens)}</span>
          <span className="usage-stat-label">Tokens</span>
        </div>
        <div className="usage-stat">
          <span className="usage-stat-value">
            {stats?.emails?.processed || 0}
          </span>
          <span className="usage-stat-label">Emails processed</span>
        </div>
        <div className="usage-stat">
          <span className="usage-stat-value">{totals.failures}</span>
          <span className="usage-stat-label">Errors</span>
        </div>
      </div>

      {stats?.stats?.length > 0 && (
        <div className="usage-table-wrap">
        <table className="usage-table">
          <thead>
            <tr>
              <th>Source</th>
              <th>Operation</th>
              <th style={{ textAlign: "right" }}>Calls</th>
              <th style={{ textAlign: "right" }}>Tokens</th>
              <th style={{ textAlign: "right" }}>Avg time</th>
            </tr>
          </thead>
          <tbody>
            {stats.stats.map((row, i) => (
              <tr key={i}>
                <td>
                  <span className="usage-table-source">{row.app_source}</span>
                </td>
                <td>{row.operation.replace(/_/g, " ")}</td>
                <td style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}>
                  {row.call_count}
                </td>
                <td style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}>
                  {formatNumber(row.total_tokens)}
                </td>
                <td style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}>
                  {row.avg_duration_ms}ms
                </td>
              </tr>
            ))}
          </tbody>
        </table>
         </div>
      )}
    </div>
  );
}