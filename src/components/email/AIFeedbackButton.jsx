import { useState, useRef, useEffect } from "react";
import { ThumbsDown, X } from "lucide-react";
import { pulseApi } from "../../lib/api";
import { useToast } from "../shared/Toast";
import { invalidateThread, invalidateThreads } from "../../lib/cache";

const OPTIONS = {
  priority: ["urgent", "high", "normal", "low", "promotional"],
  category: ["work", "personal", "finance", "travel", "promotional", "social", "newsletter", "security", "other"],
};

export default function AIFeedbackButton({ email, field, currentValue, threadId }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  // Compute menu position based on button location
  useEffect(() => {
    if (open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      setPos({
        top: rect.bottom + 4,
        left: rect.left,
      });
    }
  }, [open]);

  // Close on outside click / escape
  useEffect(() => {
    if (!open) return;
    function onClick(e) {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        !btnRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    }
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function handleSelect(newValue) {
    setSaving(true);
    try {
      await pulseApi.sendFeedback({
        emailId: email.id,
        field,
        aiValue: currentValue,
        userValue: newValue,
      });
      toast.success("Feedback saved");
      if (threadId) invalidateThread(threadId);
      invalidateThreads();
      setOpen(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button
        ref={btnRef}
        className="ai-feedback-btn"
        onClick={() => setOpen(!open)}
        title="AI got this wrong?"
      >
        <ThumbsDown size={10} />
      </button>
      {open && (
        <div
          ref={menuRef}
          style={{
            position: "fixed",
            top: pos.top,
            left: pos.left,
            background: "var(--paper)",
            border: "1px solid var(--line)",
            borderRadius: 8,
            padding: 6,
            zIndex: 10000,
            boxShadow: "var(--shadow-lg)",
            minWidth: 140,
          }}
        >
          <div style={{ fontSize: 10, color: "var(--muted)", padding: "4px 8px", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 600 }}>
            Change {field} to:
          </div>
          {(OPTIONS[field] || []).map((v) => (
            <button
              key={v}
              onClick={() => handleSelect(v)}
              disabled={saving || v === currentValue}
              style={{
                display: "block",
                width: "100%",
                textAlign: "left",
                padding: "6px 10px",
                background: v === currentValue ? "var(--soft)" : "transparent",
                borderRadius: 4,
                fontSize: 12,
                color: v === currentValue ? "var(--muted)" : "var(--ink)",
                textTransform: "capitalize",
              }}
            >
              {v}
            </button>
          ))}
          <button
            onClick={() => setOpen(false)}
            style={{
              display: "flex",
              width: "100%",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              padding: "6px 10px",
              borderTop: "1px solid var(--soft-line)",
              marginTop: 4,
              fontSize: 11,
              color: "var(--muted)",
            }}
          >
            <X size={10} /> Cancel
          </button>
        </div>
      )}
    </>
  );
}