import { useState } from "react";
import { ListTodo, Check, Send } from "lucide-react";
import { formatDate } from "../../lib/utils";
import Button from "../shared/Button";

export default function ExtractedTasks({ email, onPushSingle, onPushAll, pushing }) {
  const tasks = email.extracted_tasks || [];
  const linked = email.linked_task_ids || [];
  // Locally track push in-session (in case cache invalidation is delayed)
  const [locallyPushed, setLocallyPushed] = useState(false);
  // "Pushed" if any link exists OR locally just pushed
  const hasBeenPushed = linked.length > 0 || locallyPushed;

  async function handlePush() {
    if (onPushAll) {
      await onPushAll();
      setLocallyPushed(true);
    }
  }

  return (
    <div className="extracted-card">
      <div className="extracted-header">
        <div className="extracted-title">
          <span className="extracted-title-icon">
            <ListTodo size={13} />
          </span>
          Tasks{tasks.length > 0 && ` (${tasks.length})`}
        </div>
        {tasks.length > 0 && !hasBeenPushed && (
          <Button
            variant="accent"
            size="sm"
            onClick={handlePush}
            disabled={pushing}
          >
            <Send size={12} />
            {pushing ? "Pushing..." : "Push all to Daybook"}
          </Button>
        )}
        {hasBeenPushed && (
          <span className="extracted-linked-badge">
            <Check size={12} /> Pushed
          </span>
        )}
      </div>

      {tasks.length === 0 ? (
        <div className="extracted-empty">
          No tasks extracted from this email.
        </div>
      ) : (
        <div className="extracted-list">
          {tasks.map((task, i) => (
            <div key={i} className="extracted-item">
              <div className="extracted-item-main">
                <div className="extracted-item-title">{task.title}</div>
                <div className="extracted-item-meta">
                  {task.due_date && (
                    <span>Due: {formatDate(task.due_date)}</span>
                  )}
                  {task.priority && (
                    <span
                      className={`extracted-item-priority pri-${task.priority}`}
                    >
                      {task.priority}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}