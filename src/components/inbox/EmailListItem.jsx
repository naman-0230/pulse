import { useNavigate } from "react-router-dom";
import { Paperclip, ListTodo, Calendar, Bot } from "lucide-react";
import Avatar from "../shared/Avatar";
import Checkbox from "../shared/Checkbox";
import StatusPill from "../shared/StatusPill";
import { relativeTime, truncate } from "../../lib/utils";

export default function EmailListItem({
  email,
  selected,
  onSelect,
  showCheckbox = true,
}) {
  const navigate = useNavigate();

  const priority = email.ai_priority || "normal";
  const priorityClass =
    priority === "urgent"
      ? "is-urgent"
      : priority === "high"
      ? "is-high"
      : "";

  const hasTasks =
    email.extracted_tasks?.length > 0 || email.linked_task_ids?.length > 0;
  const hasEvents =
    email.extracted_events?.length > 0 || email.linked_event_ids?.length > 0;

  return (
    <div
      className={`email-item ${priorityClass} ${
        selected ? "is-selected" : ""
      } ${!email.is_read ? "is-unread" : ""}`}
      onClick={() => navigate(`/email/${email.id}`)}
    >
      {showCheckbox && (
        <Checkbox
          checked={selected}
          onChange={() => onSelect(email.id)}
        />
      )}

      <Avatar name={email.from_name} email={email.from_email} />

      <div className="email-item-main">
        <div className="email-item-line1">
          <span className="email-item-from">
            {email.from_name || email.from_email}
          </span>
          <span className="email-item-subject">
            · {truncate(email.subject || "(no subject)", 80)}
          </span>
        </div>
        {email.ai_summary && (
          <div className="email-item-summary">{email.ai_summary}</div>
        )}
      </div>

      <div className="email-item-meta">
        <div className="email-item-badges">
          {email.has_attachments && (
            <Paperclip
              size={12}
              style={{ color: "var(--muted)" }}
              title="Has attachment"
            />
          )}
          {hasTasks && (
            <ListTodo
              size={12}
              style={{ color: "var(--accent-fg)" }}
              title={`${email.extracted_tasks?.length || 0} tasks`}
            />
          )}
          {hasEvents && (
            <Calendar
              size={12}
              style={{ color: "var(--info)" }}
              title={`${email.extracted_events?.length || 0} events`}
            />
          )}
                    {email.is_automated && (
            <span
              title="Automated sender"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 18,
                height: 18,
                borderRadius: 4,
                background: "var(--soft)",
                color: "var(--muted)",
                border: "1px solid var(--soft-line)",
              }}
            >
              <Bot size={11} />
            </span>
          )}
          {priority !== "normal" && (
            <StatusPill tone={priority}>{priority}</StatusPill>
          )}
        </div>
        <span className="email-item-time">
          {relativeTime(email.received_at)}
        </span>
      </div>
    </div>
  );
}