import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check } from "lucide-react";

export default function Dropdown({
  label,
  value,
  options,
  onChange,
  placeholder = "Select",
  alignRight = false,
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 180 });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const menuWidth = 200;
    const viewportWidth = window.innerWidth;
    
    let left = rect.left;
    if (alignRight) {
      left = rect.right - menuWidth;
    }
    // Prevent overflow right
    if (left + menuWidth > viewportWidth - 8) {
      left = viewportWidth - menuWidth - 8;
    }
    // Prevent overflow left
    if (left < 8) left = 8;

    setPos({
      top: rect.bottom + 6,
      left,
      width: Math.max(menuWidth, rect.width),
    });
  }, [open, alignRight]);

  useEffect(() => {
    if (!open) return;
    function onClick(e) {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        !triggerRef.current?.contains(e.target)
      ) {
        setOpen(false);
      }
    }
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const selectedOption = options.find((o) => o.value === value);
  const displayLabel = selectedOption?.label || placeholder;

  const menu = open ? createPortal(
    <div
      ref={menuRef}
      className="dropdown-menu"
      style={{
        position: "fixed",
        top: pos.top,
        left: pos.left,
        minWidth: pos.width,
        zIndex: 10000,
      }}
    >
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className={`dropdown-item ${opt.value === value ? "is-selected" : ""}`}
          onClick={() => {
            onChange(opt.value);
            setOpen(false);
          }}
        >
          <span style={{ flex: 1 }}>{opt.label}</span>
          {opt.value === value && <Check size={13} />}
        </button>
      ))}
    </div>,
    document.body
  ) : null;

  return (
    <div className="dropdown">
      <button
        ref={triggerRef}
        type="button"
        className={`dropdown-trigger ${open ? "is-open" : ""}`}
        onClick={() => setOpen(!open)}
      >
        {label && <span style={{ color: "var(--muted)" }}>{label}:</span>}
        <span>{displayLabel}</span>
        <ChevronDown
          size={12}
          style={{
            transform: open ? "rotate(180deg)" : "none",
            transition: "transform 150ms",
          }}
        />
      </button>
      {menu}
    </div>
  );
}