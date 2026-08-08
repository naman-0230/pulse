import { Shield, ShieldCheck, ShieldAlert } from "lucide-react";

const MODES = [
  {
    value: "strict",
    label: "Strict",
    icon: ShieldCheck,
    description:
      "AI only sees email metadata (sender, subject, snippet). No body content is sent to the AI provider.",
  },
  {
    value: "balanced",
    label: "Balanced",
    icon: Shield,
    description:
      "AI processes emails, but financial and personal content is filtered before analysis. Best default.",
  },
  {
    value: "full",
    label: "Full AI",
    icon: ShieldAlert,
    description:
      "AI sees everything for maximum accuracy. Best summaries and extractions, no filtering.",
  },
];

export default function PrivacyModeSelector({ value, onChange }) {
  return (
    <div className="privacy-modes">
      {MODES.map((mode) => (
        <button
          key={mode.value}
          type="button"
          className={`privacy-mode ${
            value === mode.value ? "is-selected" : ""
          }`}
          onClick={() => onChange(mode.value)}
        >
          <div className="privacy-mode-name">
            <mode.icon size={14} />
            {mode.label}
          </div>
          <div className="privacy-mode-desc">{mode.description}</div>
        </button>
      ))}
    </div>
  );
}