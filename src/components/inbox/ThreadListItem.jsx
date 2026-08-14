import { useNavigate } from "react-router-dom";
import { Paperclip, ListTodo, Calendar, MessagesSquare, Star, Clock, Check } from "lucide-react";
import Avatar from "../shared/Avatar";
import Checkbox from "../shared/Checkbox";
import StatusPill from "../shared/StatusPill";
import { relativeTime, truncate } from "../../lib/utils";

export default function ThreadListItem({
  thread,
  selected,
  onSelect,
  showCheckbox = true,
}) {
  const navigate = useNavigate();

  const priority = thread.ai_priority || "normal";
  const priorityClass =
    priority === "urgent" ? "is-urgent" : priority === "high" ? "is-high" : "";

  const isMulti = thread.message_count > 1;
  const hasTasks = (thread.all_tasks?.length || 0) > 0;
  const hasEvents = (thread.all_events?.length || 0) > 0;
  const hasUnread = thread.unread_count > 0;

  const displayName =
    thread.latest_from_name || thread.latest_from_email || "Unknown";
  const displayEmail = thread.latest_from_email;
  const summary = thread.ai_summary || thread.latest_ai_summary || thread.latest_snippet;

  return (
    <div
      className={`email-item ${priorityClass} ${selected ? "is-selected" : ""} ${
        hasUnread ? "is-unread" : ""
      }`}
      onClick={() => navigate(`/thread/${thread.id}`)}
    >
      {showCheckbox && (
        <Checkbox checked={selected} onChange={() => onSelect(thread.id)} />
      )}

      <Avatar name={displayName} email={displayEmail} />

      <div className="email-item-main">
        <div className="email-item-line1">
          <span className="email-item-from">{displayName}</span>
          {isMulti && (
            <span
              style={{
                fontSize: 10,
                fontWeight: 600,
                padding: "1px 6px",
                borderRadius: 999,
                background: "var(--soft)",
                color: "var(--muted)",
                display: "inline-flex",
                alignItems: "center",
                gap: 3,
              }}
              title={`${thread.message_count} messages in thread`}
            >
              <MessagesSquare size={10} />
              {thread.message_count}
            </span>
          )}
          <span className="email-item-subject">
            · {truncate(thread.subject || "(no subject)", 80)}
          </span>
        </div>
        {thread.account_email && (
          <div
            style={{
              fontSize: 10,
              color: "var(--muted)",
              marginTop: 2,
            }}
            title="Received at"
          >
            → {thread.account_email}
          </div>
        )}
        {summary && <div className="email-item-summary">{summary}</div>}
      </div>

      <div className="email-item-meta">
        <div className="email-item-badges">
          {thread.is_starred && (
            <Star size={12} className="action-badge-star" fill="currentColor" title="Starred" />
          )}
          {thread.latest_replied_at && (
            <span className="action-badge-replied" title="Replied">
              <Check size={9} />
              Replied
            </span>
          )}
          {thread.resurfaced_at && (
            <span className="action-badge-resurfaced" title="Snooze expired">
              <Clock size={9} />
              Back
            </span>
          )}
          {thread.has_attachments && (
            <Paperclip size={12} style={{ color: "var(--muted)" }} title="Has attachment" />
          )}
          {hasTasks && (
            <ListTodo
              size={12}
              style={{ color: "var(--accent-strong)" }}
              title={`${thread.all_tasks.length} tasks`}
            />
          )}
          {hasEvents && (
            <Calendar size={12} style={{ color: "var(--info)" }} title="Has events" />
          )}
          {priority !== "normal" && <StatusPill tone={priority}>{priority}</StatusPill>}
        </div>
        <span className="email-item-time">{relativeTime(thread.last_email_at)}</span>
      </div>
    </div>
  );
}