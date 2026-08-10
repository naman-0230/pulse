import { useState, useRef, useEffect } from "react";
import { Clock, Moon, Sun, Coffee, Calendar as CalIcon } from "lucide-react";

/**
 * Preset calculators
 */
function laterTonight() {
  const d = new Date();
  d.setHours(19, 0, 0, 0);
  if (d <= new Date()) d.setDate(d.getDate() + 1);
  return d;
}
function laterToday() {
  const d = new Date();
  d.setHours(d.getHours() + 3);
  return d;
}
function tomorrowMorning() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  return d;
}
function thisWeekend() {
  const d = new Date();
  const day = d.getDay(); // 0 Sun ... 6 Sat
  const daysToSat = (6 - day + 7) % 7 || 7;
  d.setDate(d.getDate() + daysToSat);
  d.setHours(9, 0, 0, 0);
  return d;
}
function nextWeek() {
  const d = new Date();
  const day = d.getDay();
  const daysToMon = (8 - day) % 7 || 7;
  d.setDate(d.getDate() + daysToMon);
  d.setHours(9, 0, 0, 0);
  return d;
}

function formatShort(d) {
  return d.toLocaleString(undefined, {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function SnoozeMenu({ onSnooze, onClose }) {
  const ref = useRef(null);
  const [customValue, setCustomValue] = useState("");

  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    }
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const presets = [
    { label: "Later today", time: laterToday(), icon: Coffee },
    { label: "Tonight", time: laterTonight(), icon: Moon },
    { label: "Tomorrow morning", time: tomorrowMorning(), icon: Sun },
    { label: "This weekend", time: thisWeekend(), icon: CalIcon },
    { label: "Next week", time: nextWeek(), icon: CalIcon },
  ];

  function handleCustom() {
    if (!customValue) return;
    const d = new Date(customValue);
    if (isNaN(d.getTime()) || d <= new Date()) return;
    onSnooze(d.toISOString());
    onClose();
  }

  return (
    <div className="snooze-menu-panel" ref={ref}>
      {presets.map((p) => (
        <button
          key={p.label}
          type="button"
          className="snooze-menu-item"
          onClick={() => {
            onSnooze(p.time.toISOString());
            onClose();
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <p.icon size={13} />
            {p.label}
          </span>
          <span className="snooze-menu-item-time">{formatShort(p.time)}</span>
        </button>
      ))}

      <div className="snooze-menu-divider" />

      <div style={{ padding: "6px 12px" }}>
        <div
          style={{
            fontSize: 11,
            color: "var(--muted)",
            marginBottom: 4,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            fontWeight: 600,
          }}
        >
          Custom
        </div>
        <input
          type="datetime-local"
          className="snooze-custom-input"
          value={customValue}
          onChange={(e) => setCustomValue(e.target.value)}
          min={new Date(Date.now() + 60000).toISOString().slice(0, 16)}
        />
        {customValue && (
          <button
            type="button"
            className="snooze-menu-item"
            style={{ marginTop: 6, background: "var(--accent-soft)", color: "var(--accent-strong)", fontWeight: 600 }}
            onClick={handleCustom}
          >
            Snooze until this time
          </button>
        )}
      </div>
    </div>
  );
}