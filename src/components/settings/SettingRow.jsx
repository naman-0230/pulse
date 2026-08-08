export default function SettingRow({ label, description, control }) {
  return (
    <div className="setting-row">
      <div className="setting-row-info">
        <div className="setting-row-label">{label}</div>
        {description && (
          <div className="setting-row-desc">{description}</div>
        )}
      </div>
      <div className="setting-row-control">{control}</div>
    </div>
  );
}