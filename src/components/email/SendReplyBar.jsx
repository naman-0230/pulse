import { useState } from "react";
import { Send, Copy, Check, RotateCcw } from "lucide-react";
import Button from "../shared/Button";
import { useToast } from "../shared/Toast";
import { pulseApi } from "../../lib/api";
import { invalidateEmail, invalidateThread } from "../../lib/cache";
import { useDialog } from "../shared/Dialog";

export default function SendReplyBar({ email, threadId }) {
  const toast = useToast();
  const dialog = useDialog();
  const originalDraft = email.ai_reply_draft || "";
  const [draft, setDraft] = useState(originalDraft);
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!originalDraft) return null;

  const [justSent, setJustSent] = useState(false);

  async function handleSend() {
    if (!draft.trim()) {
      toast.error("Reply is empty");
      return;
    }
    const ok = await dialog.confirm({
      title: "Send reply?",
      message: `Reply will be sent to ${email.from_name || email.from_email}.`,
      confirmLabel: "Send",
    });
    if (!ok) return;
    setSending(true);
    try {
      const res = await pulseApi.sendReply(email.id, draft);
      toast.success(`Reply sent to ${res.to}`);
      setJustSent(true);
      // Full invalidation because thread has a new message now
      invalidateEmail(email.id);
      if (threadId) invalidateThread(threadId);
    } catch (err) {
      toast.error(`Send failed: ${err.message}`);
    } finally {
      setSending(false);
    }
  }
  function handleCopy() {
    navigator.clipboard.writeText(draft);
    setCopied(true);
    toast.success("Reply copied");
    setTimeout(() => setCopied(false), 2000);
  }

  function handleReset() {
    setDraft(originalDraft);
  }

  const isModified = draft !== originalDraft;
  const alreadyReplied = !!email.replied_at || justSent;

  return (
    <div className="reply-card">
      <div className="reply-card-header">
        <div className="reply-card-title">
          <Send size={16} />
          Reply
        </div>
        {alreadyReplied && (
          <span className="action-badge-replied">
            <Check size={10} /> Sent
          </span>
        )}
      </div>

      <textarea
        className="reply-textarea"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder="Your reply..."
        disabled={sending}
      />

      <div className="reply-send-actions">
        {sending && (
          <span className="reply-sending-indicator">
            <span className="spinner" /> Sending...
          </span>
        )}
        {isModified && !sending && (
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw size={12} /> Reset
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={handleCopy} disabled={sending}>
          {copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
        </Button>
        <Button
          variant="accent"
          size="sm"
          onClick={handleSend}
          disabled={sending || !draft.trim()}
        >
          <Send size={12} />
          {alreadyReplied ? "Send again" : "Send reply"}
        </Button>
      </div>
    </div>
  );
}