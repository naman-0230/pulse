import { useEffect, useState } from "react";
import { pulseApi } from "../../lib/api";
import LoadingSpinner from "../shared/LoadingSpinner";

function formatNumber(n) {
  if (!n) return "0";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

function LevelBadge({ level }) {
  const styles = {
    normal: { bg: "var(--success-soft)", color: "var(--success)", label: "Normal" },
    warn: { bg: "var(--high-soft)", color: "var(--high)", label: "Warning" },
    fallback: { bg: "var(--high-soft)", color: "var(--high)", label: "Fast model" },
    skip_optional: { bg: "var(--warn-soft)", color: "var(--warn)", label: "Skipping optional" },
    paused: { bg: "var(--warn-soft)", color: "var(--warn)", label: "Paused" },
  };
  const s = styles[level] || styles.normal;
  return (
    <span
      style={{
        padding: "3px 10px",
        borderRadius: 999,
        background: s.bg,
        color: s.color,
        fontSize: 11,
        fontWeight: 600,
        textTransform: "uppercase",
        letterSpacing: "0.05em",
      }}
    >
      {s.label}
    </span>
  );
}

export default function UsageStatsCard() {
  const [state, setState] = useState(null);
  const [breakdown, setBreakdown] = useState([]);
  const [projection, setProjection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState(7);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      pulseApi.getUsageState(),
      pulseApi.getUsageBreakdown(period),
      pulseApi.getUsageProjection(),
    ])
      .then(([s, b, p]) => {
        setState(s);
        setBreakdown(b.breakdown || []);
        setProjection(p);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [period]);

  if (loading) return <LoadingSpinner />;

  const totals = breakdown.reduce(
    (acc, row) => {
      acc.calls += Number(row.calls) || 0;
      acc.tokens += Number(row.total_tokens) || 0;
      acc.failures += Number(row.failures) || 0;
      return acc;
    },
    { calls: 0, tokens: 0, failures: 0 }
  );

  return (
    <div>
      {/* Today's usage + level */}
      {state && (
        <div
          style={{
            padding: "var(--sp-4)",
            background: "var(--soft)",
            borderRadius: "var(--radius)",
            marginBottom: "var(--sp-4)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <div style={{ fontSize: 11, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 600 }}>
              Today's usage
            </div>
            <LevelBadge level={state.level} />
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <span style={{ fontFamily: "var(--font-serif)", fontSize: 28, fontWeight: 500 }}>
              {formatNumber(state.usage.total_tokens)}
            </span>
            <span style={{ color: "var(--muted)", fontSize: 13 }}>
              of {formatNumber(state.limit)} tokens ({Math.round(state.ratio * 100)}%)
            </span>
          </div>
          <div
            style={{
              marginTop: 8,
              height: 6,
              background: "var(--line)",
              borderRadius: 999,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${Math.min(100, state.ratio * 100)}%`,
                background:
                  state.ratio >= 0.95
                    ? "var(--warn)"
                    : state.ratio >= 0.8
                    ? "var(--high)"
                    : "var(--accent-strong)",
                transition: "width 0.3s",
              }}
            />
          </div>
          {projection && (
            <div style={{ marginTop: 8, fontSize: 12, color: "var(--muted)" }}>
              Projected daily total:{" "}
              <strong style={{ color: "var(--ink-2)" }}>
                {formatNumber(projection.projectedDaily)} tokens
              </strong>
            </div>
          )}
        </div>
      )}

      {/* Period selector */}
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

      {/* Period totals */}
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
          <span className="usage-stat-value">{totals.failures}</span>
          <span className="usage-stat-label">Errors</span>
        </div>
      </div>

      {/* Breakdown table */}
      {breakdown.length > 0 && (
        <div className="usage-table-wrap">
          <table className="usage-table">
            <thead>
              <tr>
                <th>Source</th>
                <th>Operation</th>
                <th style={{ textAlign: "right" }}>Calls</th>
                <th style={{ textAlign: "right" }}>Total tokens</th>
                <th style={{ textAlign: "right" }}>Avg tokens</th>
                <th style={{ textAlign: "right" }}>Avg time</th>
              </tr>
            </thead>
            <tbody>
              {breakdown.map((row, i) => (
                <tr key={i}>
                  <td>
                    <span className="usage-table-source">{row.app_source}</span>
                  </td>
                  <td>{row.operation.replace(/_/g, " ")}</td>
                  <td style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}>
                    {row.calls}
                  </td>
                  <td style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}>
                    {formatNumber(row.total_tokens)}
                  </td>
                  <td style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}>
                    {formatNumber(row.avg_tokens)}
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