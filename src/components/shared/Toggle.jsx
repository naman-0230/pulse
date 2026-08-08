export default function Toggle({ checked, onChange, disabled }) {
  return (
    <button
      type="button"
      className={`pulse-toggle ${checked ? "is-on" : ""}`}
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      role="switch"
      aria-checked={checked}
    />
  );
}