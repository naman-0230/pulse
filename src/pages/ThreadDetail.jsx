import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft, ChevronDown, ChevronRight, RefreshCw, Send,
  Star, Archive, Clock, Mail, MailOpen,
} from "lucide-react";
import SnoozeMenu from "../components/email/SnoozeMenu";
import SendReplyBar from "../components/email/SendReplyBar";
import { useCachedFetch } from "../hooks/useCachedFetch";
import { pulseApi } from "../lib/api";
import { useToast } from "../components/shared/Toast";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import EmptyState from "../components/shared/EmptyState";
import Button from "../components/shared/Button";
import Avatar from "../components/shared/Avatar";
import StatusPill from "../components/shared/StatusPill";
import AIInsightPanel from "../components/email/AIInsightPanel";
import ExtractedTasks from "../components/email/ExtractedTasks";
import ExtractedEvents from "../components/email/ExtractedEvents";
import DaybookSuggestions from "../components/email/DaybookSuggestions";
import AttachmentList from "../components/email/AttachmentList";
import AIFeedbackButton from "../components/email/AIFeedbackButton";
import { sanitizeEmailHtml } from "../lib/sanitizeHtml";

import { invalidateThread, invalidateThreads, optimisticUpdateThread } from "../lib/cache";
import { relativeTime, formatDateTime, titleCase } from "../lib/utils";
import { useDialog } from "../components/shared/Dialog";

function MessageBodyToggle({ email }) {
  const hasHtml = Boolean(email.body_html);
  const hasText = Boolean(email.body_text || email.body_cleaned);
  const [mode, setMode] = useState(hasHtml ? "html" : "text");

  const textContent = email.body_cleaned || email.body_text || email.snippet;
  const htmlContent = email.body_html;
  const attachments = email.attachments || [];
  const hasContent = Boolean(textContent?.trim()) || hasHtml;

  return (
    <>
      {hasHtml && hasText && (
        <div className="email-body-mode" style={{ marginBottom: "var(--sp-3)" }}>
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

      {hasContent ? (
        mode === "html" && htmlContent ? (
          <div
            className="email-body-html-wrap"
            dangerouslySetInnerHTML={{ __html: sanitizeEmailHtml(htmlContent) }}
          />
        ) : (
          <div
            style={{
              fontSize: 13,
              lineHeight: 1.6,
              color: "var(--ink-2)",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {textContent}
          </div>
        )
      ) : (
        <div
          style={{
            padding: "var(--sp-4)",
            background: "var(--soft)",
            borderRadius: "var(--radius-sm)",
            color: "var(--muted)",
            fontSize: 13,
            fontStyle: "italic",
            textAlign: "center",
          }}
        >
          No text content
        </div>
      )}

      {/* Attachment indicators in message body */}
      {attachments.length > 0 && (
        <div
          style={{
            marginTop: "var(--sp-3)",
            padding: "var(--sp-3)",
            background: "var(--soft)",
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--soft-line)",
          }}
        >
          <div
            style={{
              fontSize: 10,
              color: "var(--muted)",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              fontWeight: 600,
              marginBottom: 6,
            }}
          >
            📎 {attachments.length} attachment{attachments.length === 1 ? "" : "s"}
          </div>
          {attachments.map((att, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 12,
                color: "var(--ink-2)",
                padding: "3px 0",
              }}
            >
              <span>{att.filename}</span>
              <span style={{ color: "var(--muted)", fontFamily: "var(--font-mono)" }}>
                {att.size_bytes < 1024
                  ? `${att.size_bytes} B`
                  : att.size_bytes < 1024 * 1024
                  ? `${(att.size_bytes / 1024).toFixed(1)} KB`
                  : `${(att.size_bytes / (1024 * 1024)).toFixed(1)} MB`}
              </span>
            </div>
          ))}
          <div style={{ marginTop: 6, fontSize: 11, color: "var(--muted)" }}>
            → See sidebar for download options
          </div>
        </div>
      )}
    </>
  );
}

export default function ThreadDetail() {
  const { id } = useParams();
  const toast = useToast();
  const dialog = useDialog();
  const [expanded, setExpanded] = useState({});
  const [regenerating, setRegenerating] = useState(false);
  const [pushing, setPushing] = useState(false);

  const { data, loading } = useCachedFetch(
    `thread:${id}`,
    () => pulseApi.getThread(id)
  );

  const thread = data?.thread;
  const emails = data?.emails || [];

  const navigate = useNavigate();
  const [snoozeOpen, setSnoozeOpen] = useState(false);
  const [actionPending, setActionPending] = useState(null);

  // Auto-mark thread as read on open — optimistic
  useEffect(() => {
    if (thread && thread.unread_count > 0) {
      // Update cache immediately (no refetch)
      optimisticUpdateThread(parseInt(id, 10), { unread_count: 0 });
      // Fire and forget backend call
      pulseApi.markThreadRead(id).catch(() => {
        // On failure, could restore state, but for read-marks not critical
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thread?.id]);

  // Auto-expand latest email when emails load
  useEffect(() => {
    if (emails.length > 0 && Object.keys(expanded).length === 0) {
      const latest = emails[emails.length - 1];
      setExpanded({ [latest.id]: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [emails.length]);

  function toggleEmail(emailId) {
    setExpanded((prev) => ({ ...prev, [emailId]: !prev[emailId] }));
  }

  async function handleRegenerate() {
    setRegenerating(true);
    try {
      await pulseApi.regenerateThread(id);
      toast.success("Thread summary regenerated");
      invalidateThread(id);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setRegenerating(false);
    }
  }

  async function handlePushLatestToDaybook() {
    if (!emails.length) return;
    const latest = emails[emails.length - 1];
    setPushing(true);
    try {
      const res = await pulseApi.pushToDaybook(latest.id);
      const total =
        (res.createdTasks?.length || 0) + (res.createdEvents?.length || 0);
      if (total > 0) {
        toast.success(`Created ${total} item${total === 1 ? "" : "s"} in Daybook`);
        invalidateThread(id);
      } else {
        toast.info("Nothing new to push");
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPushing(false);
    }
  }

  async function handleToggleStar() {
    const newStarred = !thread.is_starred;
    // Optimistic update
    optimisticUpdateThread(parseInt(id, 10), { is_starred: newStarred });
    try {
      await pulseApi.starThread(id, newStarred);
    } catch (err) {
      // Rollback on failure
      optimisticUpdateThread(parseInt(id, 10), { is_starred: !newStarred });
      toast.error(err.message);
    }
  }

  async function handleArchive() {
    const ok = await dialog.confirm({
      title: "Archive this conversation?",
      message: "This thread will be removed from your inbox but stays accessible via the Archived view.",
      confirmLabel: "Archive",
    });
    if (!ok) return;
    setActionPending("archive");
    try {
      await pulseApi.archiveThread(id);
      toast.success("Archived");
      invalidateThreads();
      navigate("/inbox");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActionPending(null);
    }
  }

  async function handleMarkUnread() {
    optimisticUpdateThread(parseInt(id, 10), { unread_count: 1 });
    try {
      await pulseApi.markThreadUnread(id);
      toast.success("Marked as unread");
    } catch (err) {
      optimisticUpdateThread(parseInt(id, 10), { unread_count: 0 });
      toast.error(err.message);
    }
  }

  async function handleSnooze(snoozedUntil) {
    setActionPending("snooze");
    try {
      await pulseApi.snoozeThread(id, snoozedUntil);
      const d = new Date(snoozedUntil);
      toast.success(`Snoozed until ${d.toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" })}`);
      invalidateThreads();
      navigate("/inbox");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActionPending(null);
    }
  }

  if (loading) return <LoadingSpinner page size="lg" />;
  if (!thread) return <EmptyState title="Thread not found" />;

  return (
    <>
      <Link to="/inbox" className="email-back-link">
        <ArrowLeft size={13} /> Back to inbox
      </Link>

      <div className="email-action-bar">
        <div className="email-action-bar-left">
          <Button
            variant="accent"
            size="sm"
            onClick={handlePushLatestToDaybook}
            disabled={pushing}
          >
            <Send size={13} />
            {pushing ? "Pushing..." : "Push to Daybook"}
          </Button>

          <div className="thread-actions-inline">
            <button
              type="button"
              className={`thread-action-icon-btn ${thread?.is_starred ? "is-active" : ""}`}
              onClick={handleToggleStar}
              disabled={actionPending === "star"}
              title={thread?.is_starred ? "Unstar" : "Star"}
            >
              <Star size={14} fill={thread?.is_starred ? "currentColor" : "none"} />
            </button>

            <button
              type="button"
              className="thread-action-icon-btn"
              onClick={handleMarkUnread}
              disabled={actionPending === "unread"}
              title="Mark as unread"
            >
              <Mail size={14} />
            </button>

            <div className="snooze-menu">
              <button
                type="button"
                className={`thread-action-icon-btn ${snoozeOpen ? "is-active" : ""}`}
                onClick={() => setSnoozeOpen(!snoozeOpen)}
                disabled={actionPending === "snooze"}
                title="Snooze"
              >
                <Clock size={14} />
              </button>
              {snoozeOpen && (
                <SnoozeMenu
                  onSnooze={handleSnooze}
                  onClose={() => setSnoozeOpen(false)}
                />
              )}
            </div>

            <button
              type="button"
              className="thread-action-icon-btn"
              onClick={handleArchive}
              disabled={actionPending === "archive"}
              title="Archive"
            >
              <Archive size={14} />
            </button>
          </div>
        </div>
        <div className="email-action-bar-right">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRegenerate}
            disabled={regenerating}
          >
            <RefreshCw
              size={13}
              style={{
                animation: regenerating ? "spin 1s linear infinite" : "none",
              }}
            />
            Regenerate
          </Button>
        </div>
      </div>

      <div className="email-detail-layout">
        <div>
          {/* Thread header card */}
          <div className="email-header-card">
            <div className="email-header-top">
              <div style={{ flex: 1 }}>
                <div className="email-header-from">
                  <span className="email-header-from-name">
                    {thread.participants?.length || 0} participant
                    {thread.participants?.length === 1 ? "" : "s"}
                  </span>
                  <span className="email-header-from-email">
                    · {thread.message_count} message
                    {thread.message_count === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="email-header-to" style={{ marginTop: 4 }}>
                  {thread.participants?.slice(0, 3).join(", ")}
                  {thread.participants?.length > 3 &&
                    ` +${thread.participants.length - 3}`}
                </div>
                {emails[0]?.to_emails?.length > 0 && (
                  <div
                    className="email-header-to"
                    style={{
                      marginTop: 4,
                      color: "var(--muted)",
                      fontSize: 11,
                    }}
                  >
                    Received at: <strong style={{ color: "var(--ink-3)" }}>{emails[0].to_emails[0]}</strong>
                  </div>
                )}
              </div>
              <div className="email-header-time" title={formatDateTime(thread.last_email_at)}>
                {relativeTime(thread.last_email_at)}
              </div>
            </div>

            <h1 className="email-header-subject">
              {thread.subject || "(no subject)"}
            </h1>

            <div className="email-header-badges">
              {thread.ai_priority !== "normal" && thread.ai_priority && (
                <StatusPill tone={thread.ai_priority}>{thread.ai_priority}</StatusPill>
              )}
              {thread.ai_category && (
                <StatusPill tone="accent">{thread.ai_category}</StatusPill>
              )}
              {thread.ai_action_needed && (
                <StatusPill tone="high">Action needed</StatusPill>
              )}
              {thread.has_attachments && (
                <StatusPill tone="normal">Attachments</StatusPill>
              )}
              {[...new Set(emails.flatMap((e) => e.matched_topic_names || []))].map((topic) => (
                <span
                  key={topic}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    padding: "3px 10px",
                    background: "var(--accent-soft)",
                    color: "var(--accent-strong)",
                    borderRadius: 999,
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: "0.02em",
                  }}
                  title={`Matched topic: ${topic}`}
                >
                  # {topic}
                </span>
              ))}
            </div>
          </div>

          <div style={{ height: "var(--sp-4)" }} />

          {/* Individual messages */}
          <div className="email-body-card">
            <div style={{ marginBottom: "var(--sp-4)", fontFamily: "var(--font-serif)", fontSize: 16, color: "var(--ink)" }}>
              Conversation ({emails.length})
            </div>

            {emails.map((email, i) => (
              <div
                key={email.id}
                style={{
                  marginBottom: "var(--sp-3)",
                  borderRadius: "var(--radius)",
                  border: "1px solid var(--soft-line)",
                  overflow: "hidden",
                }}
              >
                {/* Message header (clickable to expand/collapse) */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--sp-3)",
                    padding: "var(--sp-3)",
                    background: expanded[email.id] ? "var(--soft)" : "transparent",
                    cursor: "pointer",
                    transition: "background var(--t-fast)",
                  }}
                  onClick={() => toggleEmail(email.id)}
                >
                  <Avatar name={email.from_name} email={email.from_email} size="sm" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
                      <strong style={{ fontSize: 13, color: "var(--ink)" }}>
                        {email.from_name || email.from_email}
                      </strong>
                      <span style={{ fontSize: 11, color: "var(--muted)" }}>
                        {relativeTime(email.received_at)}
                      </span>
                    </div>
                    {!expanded[email.id] && email.ai_summary && (
                      <div
                        style={{
                          fontSize: 12,
                          color: "var(--muted)",
                          marginTop: 2,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {email.ai_summary}
                      </div>
                    )}
                  </div>
                  {expanded[email.id] ? (
                    <ChevronDown size={16} style={{ color: "var(--muted)" }} />
                  ) : (
                    <ChevronRight size={16} style={{ color: "var(--muted)" }} />
                  )}
                </div>

                {/* Message body (expanded) */}
                {expanded[email.id] && (
                  <div style={{ padding: "var(--sp-4)", borderTop: "1px solid var(--soft-line)" }}>
                    {email.ai_summary && (
                      <div
                        style={{
                          background: "var(--soft)",
                          padding: "10px 14px",
                          borderRadius: "var(--radius-sm)",
                          fontSize: 12,
                          color: "var(--ink-2)",
                          marginBottom: "var(--sp-3)",
                          fontStyle: "italic",
                        }}
                      >
                        {email.ai_summary}
                      </div>
                    )}
                    <MessageBodyToggle email={email} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="email-side-column">
          {/* Thread-level AI Insight */}
          <div className="ai-panel">
            <div className="ai-panel-header">
              <div className="ai-panel-header-icon">✨</div>
              <div className="ai-panel-header-title">Thread Insight</div>
            </div>
            {thread.ai_summary ? (
              <div className="ai-summary">{thread.ai_summary}</div>
            ) : (
              <div style={{ color: "var(--muted)", fontSize: 13, fontStyle: "italic" }}>
                Regenerate to get a thread summary.
              </div>
            )}
            {thread.ai_action_needed && (
              <div className="ai-action-badge">Action needed</div>
            )}
            <div className="ai-metadata">
              <div className="ai-metadata-row">
                <span className="ai-metadata-label" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  Priority
                  {emails.length > 0 && (
                    <AIFeedbackButton
                      email={emails[emails.length - 1]}
                      field="priority"
                      currentValue={thread.ai_priority}
                      threadId={id}
                    />
                  )}
                </span>
                <span className="ai-metadata-value">
                  {titleCase(thread.ai_priority || "normal")}
                </span>
              </div>
              <div className="ai-metadata-row">
                <span className="ai-metadata-label" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  Category
                  {emails.length > 0 && (
                    <AIFeedbackButton
                      email={emails[emails.length - 1]}
                      field="category"
                      currentValue={thread.ai_category}
                      threadId={id}
                    />
                  )}
                </span>
                <span className="ai-metadata-value">
                  {titleCase(thread.ai_category || "other")}
                </span>
              </div>
              <div className="ai-metadata-row">
                <span className="ai-metadata-label">Messages</span>
                <span className="ai-metadata-value">{thread.message_count}</span>
              </div>
              <div className="ai-metadata-row">
                <span className="ai-metadata-label">Unread</span>
                <span className="ai-metadata-value">{thread.unread_count}</span>
              </div>
            </div>
          </div>

          {/* Send Reply */}
          {emails.length > 0 && (
            <SendReplyBar
              email={emails[emails.length - 1]}
              threadId={id}
            />
          )}

           {/* Daybook suggestions (finance, subscription, travel, person) */}
          {emails.length > 0 && (
            <DaybookSuggestions
              email={emails[emails.length - 1]}
              threadId={id}
            />
          )}

          {/* Aggregated tasks + events */}
          {emails.length > 0 && (
            <>
              <ExtractedTasks
                email={{
                  extracted_tasks: thread.all_tasks || [],
                  linked_task_ids: emails.flatMap((e) => e.linked_task_ids || []),
                }}
                onPushAll={handlePushLatestToDaybook}
                pushing={pushing}
              />
              <ExtractedEvents
                email={{
                  extracted_events: thread.all_events || [],
                  linked_event_ids: emails.flatMap((e) => e.linked_event_ids || []),
                }}
              />
              {emails.some((e) => e.attachments?.length > 0) && (
                <AttachmentList
                  attachments={emails.flatMap((e) => e.attachments || [])}
                  category={thread.ai_category}
                />
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}