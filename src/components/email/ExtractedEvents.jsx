import { useState } from "react";
import { Calendar, Check } from "lucide-react";
import { formatDate } from "../../lib/utils";

export default function ExtractedEvents({ email }) {
  const events = email.extracted_events || [];
  const linked = email.linked_event_ids || [];
  const [locallyPushed] = useState(false);
  const allLinked = (linked.length > 0 && linked.length >= events.length) || locallyPushed;

  return (
    <div className="extracted-card">
      <div className="extracted-header">
        <div className="extracted-title">
          <span className="extracted-title-icon">
            <Calendar size={13} />
          </span>
          Events{events.length > 0 && ` (${events.length})`}
        </div>
        {allLinked && (
          <span className="extracted-linked-badge">
            <Check size={12} /> Pushed
          </span>
        )}
      </div>

      {events.length === 0 ? (
        <div className="extracted-empty">
          No events found in this email.
        </div>
      ) : (
        <div className="extracted-list">
          {events.map((event, i) => (
            <div key={i} className="extracted-item">
              <div className="extracted-item-main">
                <div className="extracted-item-title">{event.title}</div>
                <div className="extracted-item-meta">
                  {event.date && <span>{formatDate(event.date)}</span>}
                  {event.time && <span>· {event.time}</span>}
                  {event.location && <span>· {event.location}</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}