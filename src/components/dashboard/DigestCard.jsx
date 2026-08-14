import { Sparkles } from "lucide-react";

export default function DigestCard({ digest, loading }) {
  if (loading) {
    return <div className="skeleton digest-skeleton" />;
  }

  const isEmpty = !digest || digest.total_count === 0;

  return (
    <article className="digest-card">
      <div className="digest-card-header">
        <div className="digest-card-eyebrow">
          <span className="digest-card-eyebrow-dot" />
          {digest?.digest_type === "evening" ? "Evening wrap-up" : "Today's briefing"}
        </div>
        <Sparkles size={16} style={{ color: "var(--accent-fg)" }} />
      </div>

      {isEmpty ? (
        <p className="digest-narrative-empty">
          No emails processed yet today. Sync your inbox to get a briefing.
        </p>
      ) : (
        <>
          <p className="digest-narrative">{digest.summary}</p>

          <div className="digest-meta-row">
            <div className="digest-meta">
              <span className="digest-meta-value is-urgent">
                {digest.urgent_count || 0}
              </span>
              <span className="digest-meta-label">Urgent</span>
            </div>
            <div className="digest-meta">
              <span className="digest-meta-value">
                {digest.important_count || 0}
              </span>
              <span className="digest-meta-label">Important</span>
            </div>
            <div className="digest-meta">
              <span className="digest-meta-value">
                {digest.total_count || 0}
              </span>
              <span className="digest-meta-label">Total today</span>
            </div>
          </div>
        </>
      )}
    </article>
  );
}