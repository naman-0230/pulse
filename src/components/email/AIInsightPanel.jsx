import { Sparkles, AlertCircle } from "lucide-react";
import { titleCase } from "../../lib/utils";
import AIFeedbackButton from "./AIFeedbackButton";

export default function AIInsightPanel({ email }) {
  if (!email.ai_processed_at) {
    return (
      <div className="ai-panel">
        <div className="ai-panel-header">
          <div className="ai-panel-header-icon">
            <Sparkles size={14} />
          </div>
          <div className="ai-panel-header-title">AI Insight</div>
        </div>
        <p style={{ color: "var(--muted)", fontSize: 13, fontStyle: "italic" }}>
          Not processed yet. Trigger a sync to analyse this email.
        </p>
      </div>
    );
  }

  return (
    <div className="ai-panel">
      <div className="ai-panel-header">
        <div className="ai-panel-header-icon">
          <Sparkles size={14} />
        </div>
        <div className="ai-panel-header-title">AI Insight</div>
      </div>

      {email.ai_summary && (
        <div className="ai-summary">{email.ai_summary}</div>
      )}

      {email.ai_action_needed && (
        <div className="ai-action-badge">
          <AlertCircle size={12} /> Action needed
        </div>
      )}

      <div className="ai-metadata">
        <div className="ai-metadata-row">
          <span className="ai-metadata-label" style={{ display: "flex", alignItems: "center", gap: 4 }}>
            Priority
            <AIFeedbackButton email={email} field="priority" currentValue={email.ai_priority} />
          </span>
          <span className="ai-metadata-value">
            {titleCase(email.ai_priority || "normal")}
          </span>
        </div>
                <div className="ai-metadata-row">
          <span className="ai-metadata-label" style={{ display: "flex", alignItems: "center", gap: 4 }}>
            Category
            <AIFeedbackButton email={email} field="category" currentValue={email.ai_category} />
          </span>
          <span className="ai-metadata-value">
            {titleCase(email.ai_category || "other")}
          </span>
        </div>
        <div className="ai-metadata-row">
          <span className="ai-metadata-label">Sentiment</span>
          <span className="ai-metadata-value">
            {titleCase(email.ai_sentiment || "neutral")}
          </span>
        </div>
        <div className="ai-metadata-row">
          <span className="ai-metadata-label">Language</span>
          <span className="ai-metadata-value">
            {(email.detected_language || "unknown").toUpperCase()}
          </span>
        </div>
        <div className="ai-metadata-row" style={{ gridColumn: "1 / -1" }}>
          <span className="ai-metadata-label">Model</span>
          <span
            className="ai-metadata-value"
            style={{ fontFamily: "var(--font-mono)", fontSize: 11 }}
          >
            {email.ai_model_used === "rule-based"
              ? "Rule-based (AI skipped)"
              : (email.ai_model_used || "").split("/").pop() || "—"}
          </span>
        </div>
      </div>

      {email.is_automated && (
        <div
          style={{
            marginTop: "var(--sp-3)",
            padding: "8px 12px",
            background: "var(--soft)",
            border: "1px solid var(--soft-line)",
            borderRadius: "var(--radius-sm)",
            fontSize: 11,
            color: "var(--muted)",
          }}
        >
          Automated sender detected
          {email.automated_reason ? ` · ${email.automated_reason.replace(/_/g, " ")}` : ""}
        </div>
      )}
    </div>
  );
}