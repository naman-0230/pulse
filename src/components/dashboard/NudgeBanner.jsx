import { AlertTriangle, Info, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCachedFetch } from "../../hooks/useCachedFetch";
import { pulseApi } from "../../lib/api";
import { cacheInvalidatePrefix } from "../../lib/cache";
import { useToast } from "../shared/Toast";

export default function NudgeBanner() {
  const navigate = useNavigate();
  const toast = useToast();
  const { data } = useCachedFetch("nudges:list", () => pulseApi.getNudges());
  const nudges = data?.nudges || [];

  async function handleDismiss(nudgeId) {
    try {
      // Dismiss for 24h; if you want permanent, pass null instead of the date
      const reappearAfter = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      await pulseApi.dismissNudge(nudgeId, reappearAfter);
      cacheInvalidatePrefix("nudges:");
      toast.info("Nudge dismissed for 24 hours");
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (nudges.length === 0) return null;

  return (
    <div style={{ marginBottom: "var(--sp-4)" }}>
      {nudges.map((n) => (
        <div key={n.id} className={`nudge-banner is-${n.severity}`}>
          <div className="nudge-banner-icon">
            {n.severity === "warn" ? <AlertTriangle size={14} /> : <Info size={14} />}
          </div>
          <div className="nudge-banner-message">{n.message}</div>
          {n.url && (
            <button className="nudge-banner-action" onClick={() => navigate(n.url)}>
              {n.action || "View"}
            </button>
          )}
          <button
            onClick={() => handleDismiss(n.id)}
            title="Dismiss for 24 hours"
            style={{
              width: 24,
              height: 24,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 4,
              color: "var(--muted)",
              transition: "all var(--t-fast)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--soft)";
              e.currentTarget.style.color = "var(--ink)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "var(--muted)";
            }}
          >
            <X size={12} />
          </button>
        </div>
      ))}
    </div>
  );
}