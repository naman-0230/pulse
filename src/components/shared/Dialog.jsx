import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Info, HelpCircle, X } from "lucide-react";
import Button from "./Button";

const DialogContext = createContext(null);

/**
 * Provider — wraps app, provides dialog functions
 */
export function DialogProvider({ children }) {
  const [dialogs, setDialogs] = useState([]);

  const openDialog = useCallback((config) => {
    return new Promise((resolve) => {
      const id = Date.now() + Math.random();
      setDialogs((prev) => [
        ...prev,
        { id, ...config, resolve },
      ]);
    });
  }, []);

  const closeDialog = useCallback((id, value) => {
    setDialogs((prev) => {
      const dialog = prev.find((d) => d.id === id);
      if (dialog) dialog.resolve(value);
      return prev.filter((d) => d.id !== id);
    });
  }, []);

  const confirm = useCallback(
    ({ title, message, confirmLabel = "Confirm", cancelLabel = "Cancel", danger = false }) =>
      openDialog({
        type: "confirm",
        title,
        message,
        confirmLabel,
        cancelLabel,
        danger,
      }),
    [openDialog]
  );

  const alert = useCallback(
    ({ title, message, buttonLabel = "OK" }) =>
      openDialog({
        type: "alert",
        title,
        message,
        buttonLabel,
      }),
    [openDialog]
  );

  const prompt = useCallback(
    ({ title, message, placeholder = "", defaultValue = "", confirmLabel = "OK", cancelLabel = "Cancel" }) =>
      openDialog({
        type: "prompt",
        title,
        message,
        placeholder,
        defaultValue,
        confirmLabel,
        cancelLabel,
      }),
    [openDialog]
  );

  return (
    <DialogContext.Provider value={{ confirm, alert, prompt }}>
      {children}
      {dialogs.length > 0 &&
        createPortal(
          <>
            {dialogs.map((dialog) => (
              <DialogInstance
                key={dialog.id}
                dialog={dialog}
                onClose={(v) => closeDialog(dialog.id, v)}
              />
            ))}
          </>,
          document.body
        )}
    </DialogContext.Provider>
  );
}

/**
 * Hook to access dialog functions
 */
export function useDialog() {
  const ctx = useContext(DialogContext);
  if (!ctx) throw new Error("useDialog must be used inside DialogProvider");
  return ctx;
}

/**
 * Individual dialog component
 */
function DialogInstance({ dialog, onClose }) {
  const [inputValue, setInputValue] = useState(dialog.defaultValue || "");

  // Escape to cancel, Enter to confirm
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") {
        onClose(dialog.type === "confirm" ? false : null);
      }
      if (e.key === "Enter" && dialog.type !== "prompt") {
        e.preventDefault();
        if (dialog.type === "confirm") onClose(true);
        else onClose(undefined);
      }
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [dialog, onClose]);

  function handleBackdropClick(e) {
    if (e.target === e.currentTarget) {
      onClose(dialog.type === "confirm" ? false : null);
    }
  }

  const Icon = dialog.danger ? AlertTriangle : dialog.type === "prompt" ? HelpCircle : Info;

  return (
    <div className="dialog-overlay" onClick={handleBackdropClick}>
      <div className="dialog-panel" onClick={(e) => e.stopPropagation()}>
        <div className={`dialog-icon ${dialog.danger ? "is-danger" : ""}`}>
          <Icon size={20} />
        </div>

        {dialog.title && <div className="dialog-title">{dialog.title}</div>}
        {dialog.message && <div className="dialog-message">{dialog.message}</div>}

        {dialog.type === "prompt" && (
          <input
            type="text"
            className="dialog-input"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={dialog.placeholder}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onClose(inputValue);
              }
            }}
          />
        )}

        <div className="dialog-actions">
          {dialog.type !== "alert" && (
            <Button
              variant="soft"
              onClick={() => onClose(dialog.type === "confirm" ? false : null)}
            >
              {dialog.cancelLabel || "Cancel"}
            </Button>
          )}
          <Button
            variant={dialog.danger ? "primary" : "accent"}
            style={dialog.danger ? { background: "var(--warn)", color: "white" } : {}}
            onClick={() => {
              if (dialog.type === "confirm") onClose(true);
              else if (dialog.type === "prompt") onClose(inputValue);
              else onClose(undefined);
            }}
          >
            {dialog.confirmLabel || dialog.buttonLabel || "OK"}
          </Button>
        </div>
      </div>
    </div>
  );
}