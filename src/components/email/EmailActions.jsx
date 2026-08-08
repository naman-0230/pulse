import { RefreshCw, ExternalLink, Send, Trash2 } from "lucide-react";
import Button from "../shared/Button";

export default function EmailActions({
  email,
  onReprocess,
  onPushToDaybook,
  reprocessing,
  pushing,
}) {
  const hasExtracted =
    email.extracted_tasks?.length > 0 || email.extracted_events?.length > 0;
  const alreadyPushed =
    email.linked_task_ids?.length > 0 || email.linked_event_ids?.length > 0;

  return (
    <div className="email-action-bar">
      <div className="email-action-bar-left">
        {hasExtracted && !alreadyPushed && (
          <Button
            variant="accent"
            size="sm"
            onClick={onPushToDaybook}
            disabled={pushing}
          >
            <Send size={13} />
            {pushing ? "Pushing..." : "Push to Daybook"}
          </Button>
        )}
      </div>
      <div className="email-action-bar-right">
        <Button
          variant="outline"
          size="sm"
          onClick={onReprocess}
          disabled={reprocessing}
          title="Re-run AI on this email"
        >
          <RefreshCw
            size={13}
            style={{
              animation: reprocessing ? "spin 1s linear infinite" : "none",
            }}
          />
          Re-process
        </Button>
      </div>
    </div>
  );
}