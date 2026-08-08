export default function StatusPill({ children, tone = "normal", className = "" }) {
  return (
    <span className={`pill tone-${tone} ${className}`}>
      {children}
    </span>
  );
}