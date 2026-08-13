import { AlertTriangle, Zap, Pause } from "lucide-react";
import { useCachedFetch } from "../../hooks/useCachedFetch";
import { pulseApi } from "../../lib/api";

const CONFIG = {
  warn: {
    icon: AlertTriangle,
    color: "var(--high)",
    bg: "var(--high-soft)",
    message: (state) =>
      `AI usage at ${Math.round(state.ratio * 100)}% of daily limit. Approaching threshold.`,
  },
  fallback: {
    icon: Zap,
    color: "var(--high)",
    bg: "var(--high-soft)",
    message: (state) =>
      `Using fast model (${Math.round(state.ratio * 100)}% of limit used). Slight quality reduction.`,
  },
  skip_optional: {
    icon: AlertTriangle,
    color: "var(--warn)",
    bg: "var(--warn-soft)",
    message: (state) =>
      `${Math.round(state.ratio * 100)}% used. Digests + thread summaries paused. Emails still processing.`,
  },
  paused: {
    icon: Pause,
    color: "var(--warn)",
    bg: "var(--warn-soft)",
    message: () => `Daily AI limit reached. All AI processing paused until tomorrow.`,
  },
};

export default function UsageWarningBanner() {
  const { data } = useCachedFetch("usage:state", () => pulseApi.getUsageState());
  if (!data || data.level === "normal") return null;

  const config = CONFIG[data.level];
  if (!config) return null;
  const Icon = config.icon;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 16px",
        background: config.bg,
        color: config.color,
        borderRadius: "var(--radius)",
        marginBottom: "var(--sp-3)",
        fontSize: 13,
        fontWeight: 500,
        border: `1px solid ${config.color}`,
      }}
    >
      <Icon size={16} />
      <span style={{ flex: 1 }}>{config.message(data)}</span>
      {data.budgetMode && (
        <span
          style={{
            fontSize: 10,
            padding: "2px 8px",
            borderRadius: 999,
            background: "rgba(255,255,255,0.3)",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          Budget mode ON
        </span>
      )}
    </div>
  );
}