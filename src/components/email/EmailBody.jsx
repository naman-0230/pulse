import { useState } from "react";
import { sanitizeEmailHtml } from "../../lib/sanitizeHtml";

export default function EmailBody({ email }) {
  const hasHtml = Boolean(email.body_html);
  const hasText = Boolean(email.body_text);
  const [mode, setMode] = useState(hasHtml ? "html" : "text");

  const content =
    mode === "html" ? email.body_html : email.body_text || email.snippet;

  if (!content) {
    return (
      <div className="email-body-card">
        <div className="email-body-content" style={{ color: "var(--muted)", fontStyle: "italic" }}>
          (No content)
        </div>
      </div>
    );
  }

  return (
    <div className="email-body-card">
      {hasHtml && hasText && (
        <div className="email-body-mode">
          <button
            className={`email-mode-btn ${mode === "html" ? "is-active" : ""}`}
            onClick={() => setMode("html")}
          >
            Rich text
          </button>
          <button
            className={`email-mode-btn ${mode === "text" ? "is-active" : ""}`}
            onClick={() => setMode("text")}
          >
            Plain text
          </button>
        </div>
      )}

      {mode === "html" ? (
        <div
          className="email-body-html-wrap"
          dangerouslySetInnerHTML={{ __html: sanitizeEmailHtml(content) }}
        />
      ) : (
        <div className="email-body-content">{content}</div>
      )}
    </div>
  );
}