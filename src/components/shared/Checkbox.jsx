import { Check } from "lucide-react";

export default function Checkbox({ checked, onChange, onClick }) {
  function handleClick(e) {
    e.stopPropagation();
    if (onClick) onClick(e);
    if (onChange) onChange(!checked);
  }

  return (
    <button
      type="button"
      className={`pulse-checkbox ${checked ? "is-checked" : ""}`}
      onClick={handleClick}
      aria-checked={checked}
      role="checkbox"
    >
      <Check size={11} strokeWidth={3} />
    </button>
  );
}