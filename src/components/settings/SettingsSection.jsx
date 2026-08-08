export default function SettingsSection({
  id,
  icon: Icon,
  title,
  description,
  children,
  danger = false,
}) {
  return (
    <section
      id={id}
      className={`settings-section ${danger ? "danger-zone" : ""}`}
    >
      <div className="settings-section-header">
        {Icon && (
          <div className="settings-section-icon">
            <Icon size={18} />
          </div>
        )}
        <div className="settings-section-info">
          <h2 className="settings-section-title">{title}</h2>
          {description && (
            <p className="settings-section-desc">{description}</p>
          )}
        </div>
      </div>
      <div>{children}</div>
    </section>
  );
}