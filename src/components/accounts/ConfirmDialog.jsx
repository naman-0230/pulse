import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import Button from "../shared/Button";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  danger = false,
}) {
  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === "Escape") onCancel();
      if (e.key === "Enter") onConfirm();
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onCancel, onConfirm]);

  if (!open) return null;

  return (
    <div className="confirm-overlay" onClick={onCancel}>
      <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
        {danger && (
          <div className="confirm-icon">
            <AlertTriangle size={22} />
          </div>
        )}
        <div className="confirm-title">{title}</div>
        <div className="confirm-message">{message}</div>
        <div className="confirm-actions">
          <Button variant="soft" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            variant={danger ? "primary" : "accent"}
            onClick={onConfirm}
            style={danger ? { background: "var(--warn)", color: "white" } : {}}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}