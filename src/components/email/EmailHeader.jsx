import Avatar from "../shared/Avatar";
import StatusPill from "../shared/StatusPill";
import { formatDateTime, relativeTime } from "../../lib/utils";

export default function EmailHeader({ email }) {
  const priority = email.ai_priority || "normal";
  const category = email.ai_category || "other";

  return (
    <div className="email-header-card">
      <div className="email-header-top">
        <Avatar
          name={email.from_name}
          email={email.from_email}
          size="lg"
        />
        <div className="email-header-info">
          <div className="email-header-from">
            <span className="email-header-from-name">
              {email.from_name || email.from_email}
            </span>
            {email.from_name && (
              <span className="email-header-from-email">
                &lt;{email.from_email}&gt;
              </span>
            )}
          </div>
          {email.to_emails?.length > 0 && (
            <div className="email-header-to">
              to {email.to_emails.slice(0, 2).join(", ")}
              {email.to_emails.length > 2 && ` +${email.to_emails.length - 2}`}
            </div>
          )}
        </div>
        <div
          className="email-header-time"
          title={formatDateTime(email.received_at)}
        >
          {relativeTime(email.received_at)}
        </div>
      </div>

      <h1 className="email-header-subject">
        {email.subject || "(no subject)"}
      </h1>

      <div className="email-header-badges">
        {priority !== "normal" && (
          <StatusPill tone={priority}>{priority}</StatusPill>
        )}
        <StatusPill tone="accent">{category}</StatusPill>
        {email.ai_action_needed && (
          <StatusPill tone="high">Action needed</StatusPill>
        )}
        {email.has_attachments && (
          <StatusPill tone="normal">Attachments</StatusPill>
        )}
      </div>
    </div>
  );
}