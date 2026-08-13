import { AlertTriangle, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCachedFetch } from "../../hooks/useCachedFetch";
import { pulseApi } from "../../lib/api";

export default function NudgeBanner() {
  const navigate = useNavigate();
  const { data } = useCachedFetch("nudges:list", () => pulseApi.getNudges());
  const nudges = data?.nudges || [];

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
        </div>
      ))}
    </div>
  );
}