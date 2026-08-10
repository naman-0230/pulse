import { useNavigate } from "react-router-dom";
import Avatar from "./Avatar";
import StatusPill from "./StatusPill";
import { relativeTime, truncate } from "../../lib/utils";

export default function EmailRow({ email, showSummary = true }) {
  const navigate = useNavigate();

  const priority = email.ai_priority || "normal";
  const priorityClass =
    priority === "urgent"
      ? "is-urgent"
      : priority === "high"
      ? "is-high"
      : "";

  const isUnread = !email.is_read;

  return (
    <div
      className={`email-row ${priorityClass} ${isUnread ? "is-unread" : ""}`}
      onClick={() => {
        // Prefer thread route if we have thread id; fallback to email
        if (email.pulse_thread_id) {
          navigate(`/thread/${email.pulse_thread_id}`);
        } else {
          navigate(`/email/${email.id}`);
        }
      }}
    >
      <Avatar name={email.from_name} email={email.from_email} />

      <div className="email-row-main">
        <div className="email-row-header">
          <span className="email-row-from">
            {email.from_name || email.from_email}
          </span>
          <span className="email-row-subject">
            · {truncate(email.subject || "(no subject)", 60)}
          </span>
        </div>
        {showSummary && email.ai_summary && (
          <div className="email-row-summary">{email.ai_summary}</div>
        )}
      </div>

      <div className="email-row-meta">
        {priority !== "normal" && (
          <StatusPill tone={priority}>{priority}</StatusPill>
        )}
        <span className="email-row-time">
          {relativeTime(email.received_at)}
        </span>
      </div>
    </div>
  );
}