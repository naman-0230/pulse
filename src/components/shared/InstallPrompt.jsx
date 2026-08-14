import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import Logo from "./Logo";
import Button from "./Button";
import {
  setupInstallPrompt,
  triggerInstall,
  isInstallPromptDismissed,
  dismissInstallPrompt,
  isRunningAsPWA,
} from "../../lib/pwa";

export default function InstallPrompt() {
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    if (isRunningAsPWA()) return;
    if (isInstallPromptDismissed()) return;

    setupInstallPrompt((available) => {
      setCanInstall(available);
    });
  }, []);

  async function handleInstall() {
    const result = await triggerInstall();
    if (result.outcome === "accepted") {
      setCanInstall(false);
    }
  }

  function handleDismiss() {
    dismissInstallPrompt();
    setCanInstall(false);
  }

  if (!canInstall) return null;

  return (
    <div className="install-prompt">
      <div className="install-prompt-icon">
        <Download size={18} />
      </div>
      <div className="install-prompt-text">
        <div className="install-prompt-title">Install Pulse</div>
        <div className="install-prompt-subtitle">
          Faster access, works offline, feels native
        </div>
      </div>
      <div className="install-prompt-actions">
        <Button variant="ghost" size="sm" onClick={handleDismiss}>
          <X size={12} />
        </Button>
        <Button variant="accent" size="sm" onClick={handleInstall}>
          Install
        </Button>
      </div>
    </div>
  );
}