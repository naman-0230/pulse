export default function Logo({ size = "md", animated = true }) {
  const sizes = {
    sm: { fontSize: 16, dotSize: 7 },
    md: { fontSize: 22, dotSize: 10 },
    lg: { fontSize: 32, dotSize: 14 },
  };
  const { fontSize, dotSize } = sizes[size] || sizes.md;

  return (
    <div className="logo" style={{ fontSize }}>
      <span
        className={`logo-dot ${animated ? "" : "logo-dot-static"}`}
        style={{ width: dotSize, height: dotSize }}
        aria-hidden="true"
      />
      <span>Pulse</span>
    </div>
  );
}