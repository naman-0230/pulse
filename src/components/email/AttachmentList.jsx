import { useState, useEffect } from "react";
import { Paperclip, FileText, Image as ImageIcon, File, Download, ExternalLink, Copy, Check, ShieldAlert } from "lucide-react";
import { API_URL } from "../../lib/api";
import { pulseApi } from "../../lib/api";
import { useCachedFetch } from "../../hooks/useCachedFetch";
import { useToast } from "../shared/Toast";

const NOTEBOOKLM_URL = "https://notebooklm.google.com/";

function formatBytes(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function iconFor(mime) {
  if (!mime) return File;
  if (mime.startsWith("image/")) return ImageIcon;
  if (mime.includes("pdf") || mime.includes("document")) return FileText;
  return File;
}

/**
 * Build a smart prompt based on category (used in Full AI or Balanced modes)
 */
function buildPromptFor(category) {
  const prompts = {
    finance: "Extract from this document: bill amount, currency, due date, merchant, account number, and payment instructions. Then summarize in 2 sentences.",
    travel: "Extract from this document: booking reference (PNR), departure and arrival dates/times, from/to locations, passenger name, provider, and cancellation policy. Then summarize in 2 sentences.",
    security: "Summarize this document. Extract any action items, deadlines, and security-related instructions.",
    work: "Summarize this document. Extract all action items, deadlines, names mentioned, and decisions made.",
    contract: "Extract from this document: parties involved, effective date, key obligations, payment terms, termination clauses, and important deadlines. Then summarize in 3 sentences.",
    generic: "Summarize this document in 3 sentences. Then list all action items, deadlines, and important names or amounts mentioned.",
  };
  return prompts[category] || prompts.generic;
}

function AttachmentActions({ attachment, category, privacyMode }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const downloadUrl = `${API_URL}/pulse/attachments/${attachment.id}/download`;
  const prompt = buildPromptFor(category);

  function handleCopyPrompt() {
    navigator.clipboard.writeText(prompt);
    setCopied(true);
    toast.success("Prompt copied. Paste in NotebookLM.");
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownload() {
    // Open in new tab so cookies/auth work
    window.open(downloadUrl, "_blank");
  }

  function handleOpenNotebookLM() {
    if (privacyMode === "balanced") {
      if (!confirm("Opening NotebookLM will send this document to Google when you upload it there. Continue?")) {
        return;
      }
    }
    window.open(NOTEBOOKLM_URL, "_blank", "noopener");
  }

  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
      <button
        onClick={handleDownload}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          padding: "5px 10px",
          background: "var(--soft)",
          color: "var(--ink-2)",
          borderRadius: "var(--radius-sm)",
          fontSize: 11,
          fontWeight: 500,
          transition: "all var(--t-fast)",
        }}
      >
        <Download size={11} />
        Download
      </button>

      {privacyMode !== "strict" && (
        <>
          <button
            onClick={handleOpenNotebookLM}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "5px 10px",
              background: "var(--accent-soft)",
              color: "var(--accent-strong)",
              borderRadius: "var(--radius-sm)",
              fontSize: 11,
              fontWeight: 600,
              transition: "all var(--t-fast)",
            }}
          >
            <ExternalLink size={11} />
            Open NotebookLM
          </button>

          {privacyMode !== "balanced" && (
            <button
              onClick={handleCopyPrompt}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "5px 10px",
                background: "transparent",
                color: "var(--muted)",
                borderRadius: "var(--radius-sm)",
                fontSize: 11,
                fontWeight: 500,
                border: "1px solid var(--line)",
              }}
              title="Copy smart prompt for this document type"
            >
              {copied ? <Check size={11} /> : <Copy size={11} />}
              {copied ? "Copied" : "Copy prompt"}
            </button>
          )}
        </>
      )}

      {privacyMode === "strict" && (
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: "5px 10px",
            color: "var(--muted)",
            fontSize: 11,
            fontStyle: "italic",
          }}
          title="Strict privacy mode blocks external AI services"
        >
          <ShieldAlert size={11} />
          External AI blocked (strict mode)
        </span>
      )}
    </div>
  );
}

export default function AttachmentList({ attachments, category }) {
  // Get privacy mode from settings
  const { data: settingsData } = useCachedFetch("settings:list", () => pulseApi.getSettings());
  const privacyMode = settingsData?.settings?.privacy_mode || "balanced";

  if (!attachments || attachments.length === 0) return null;

  return (
    <div className="extracted-card">
      <div className="extracted-header">
        <div className="extracted-title">
          <span className="extracted-title-icon">
            <Paperclip size={13} />
          </span>
          Attachments ({attachments.length})
        </div>
      </div>

      <div className="attachment-list">
        {attachments.map((att) => {
          const Icon = iconFor(att.mime_type);
          return (
            <div key={att.id} style={{ marginBottom: "var(--sp-3)" }}>
              <div className="attachment-item">
                <Icon size={14} className="attachment-icon" />
                <span className="attachment-name">{att.filename}</span>
                <span className="attachment-size">
                  {formatBytes(att.size_bytes)}
                </span>
              </div>
              <AttachmentActions
                attachment={att}
                category={category}
                privacyMode={privacyMode}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}