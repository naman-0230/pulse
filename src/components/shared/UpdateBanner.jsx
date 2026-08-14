import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { onUpdateAvailable } from "../../lib/pwa";

export default function UpdateBanner() {
  const [updateFn, setUpdateFn] = useState(null);

  useEffect(() => {
    onUpdateAvailable((fn) => {
      setUpdateFn(() => fn);
    });
  }, []);

  if (!updateFn) return null;

  return (
    <div className="update-banner">
      <RefreshCw size={13} />
      <span>New version available</span>
      <button className="update-banner-button" onClick={() => updateFn(true)}>
        Reload
      </button>
    </div>
  );
}