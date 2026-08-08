import { useState, useEffect } from "react";
import { MessageSquare, Copy, Check, RotateCcw } from "lucide-react";
import Button from "../shared/Button";
import { useToast } from "../shared/Toast";

export default function ReplyDraftCard({ email }) {
  const toast = useToast();
  const originalDraft = email.ai_reply_draft || "";
  const [draft, setDraft] = useState(originalDraft);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setDraft(originalDraft);
  }, [originalDraft]);

  if (!originalDraft) {
    return null;
  }

  function handleCopy() {
    navigator.clipboard.writeText(draft);
    setCopied(true);
    toast.success("Reply copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  }

  function handleReset() {
    setDraft(originalDraft);
    toast.info("Reset to AI draft");
  }

  const isModified = draft !== originalDraft;

  return (
    <div className="reply-card">
      <div className="reply-card-header">
        <div className="reply-card-title">
          <MessageSquare size={16} />
          Suggested reply
        </div>
      </div>

      <textarea
        className="reply-textarea"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
      />

      <div className="reply-card-actions">
        {isModified && (
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw size={12} /> Reset
          </Button>
        )}
        <Button variant="accent" size="sm" onClick={handleCopy}>
          {copied ? (
            <>
              <Check size={12} /> Copied
            </>
          ) : (
            <>
              <Copy size={12} /> Copy reply
            </>
          )}
        </Button>
      </div>
    </div>
  );
}