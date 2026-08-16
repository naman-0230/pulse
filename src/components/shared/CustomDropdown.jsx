import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check } from "lucide-react";

/**
 * Universal custom dropdown that portals to body
 * Props:
 *   value: current selected value
 *   options: [{ value, label, hint?, icon? }]
 *   onChange: (value) => void
 *   placeholder: string
 *   width: number (min width)
 *   size: 'sm' | 'md'
 */
export default function CustomDropdown({
  value,
  options = [],
  onChange,
  placeholder = "Select…",
  width = 180,
  size = "md",
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0, width });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const menuWidth = Math.max(width, rect.width);
    const viewportH = window.innerHeight;
    const viewportW = window.innerWidth;

    let left = rect.left;
    if (left + menuWidth > viewportW - 8) {
      left = viewportW - menuWidth - 8;
    }
    if (left < 8) left = 8;

    // If not enough room below, flip up
    const spaceBelow = viewportH - rect.bottom;
    const menuHeightGuess = Math.min(options.length * 40 + 12, 320);
    const openUp = spaceBelow < menuHeightGuess && rect.top > menuHeightGuess;

    setPos({
      top: openUp ? rect.top - menuHeightGuess - 6 : rect.bottom + 6,
      left,
      width: menuWidth,
    });
  }, [open, options.length, width]);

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

  const selected = options.find((o) => o.value === value);
  const label = selected?.label ?? placeholder;

  const trigger = (
    <button
      ref={triggerRef}
      type="button"
      onClick={() => !disabled && setOpen(!open)}
      disabled={disabled}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        padding: size === "sm" ? "6px 10px" : "9px 14px",
        background: "var(--paper)",
        border: `1px solid var(--line)`,
        borderRadius: "var(--radius)",
        color: "var(--ink)",
        fontSize: size === "sm" ? 12 : 13,
        fontFamily: "var(--font-sans)",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.6 : 1,
        minWidth: width,
        width: "100%",
        transition: "all var(--t-fast)",
        outline: open ? "2px solid var(--accent-strong)" : "none",
        outlineOffset: 2,
      }}
    >
      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {selected?.icon && <span style={{ marginRight: 6 }}>{selected.icon}</span>}
        {label}
      </span>
      <ChevronDown
        size={13}
        style={{
          flexShrink: 0,
          transform: open ? "rotate(180deg)" : "none",
          transition: "transform 150ms",
          color: "var(--muted)",
        }}
      />
    </button>
  );

  const menu = open
    ? createPortal(
        <div
          ref={menuRef}
          style={{
            position: "fixed",
            top: pos.top,
            left: pos.left,
            minWidth: pos.width,
            maxHeight: 320,
            overflowY: "auto",
            background: "var(--paper)",
            border: "1px solid var(--line)",
            borderRadius: "var(--radius)",
            boxShadow: "var(--shadow-lg)",
            padding: 4,
            zIndex: 10000,
            animation: "fadeInUp 150ms both",
          }}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  padding: "8px 12px",
                  width: "100%",
                  background: isSelected ? "var(--accent-soft)" : "transparent",
                  color: isSelected ? "var(--accent-strong)" : "var(--ink)",
                  border: "none",
                  borderRadius: "var(--radius-sm)",
                  fontSize: 13,
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "background 100ms",
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) e.currentTarget.style.background = "var(--soft)";
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) e.currentTarget.style.background = "transparent";
                }}
              >
                <span style={{ display: "flex", flexDirection: "column", gap: 1, minWidth: 0 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    {opt.icon}
                    {opt.label}
                  </span>
                  {opt.hint && (
                    <span style={{ fontSize: 10, color: "var(--muted)" }}>
                      {opt.hint}
                    </span>
                  )}
                </span>
                {isSelected && <Check size={13} style={{ flexShrink: 0 }} />}
              </button>
            );
          })}
        </div>,
        document.body
      )
    : null;

  return (
    <>
      {trigger}
      {menu}
    </>
  );
}