import { Mail, AlertCircle, Zap, CheckCircle2 } from "lucide-react";

export default function StatsGrid({ stats, loading }) {
  if (loading) {
    return (
      <div className="stats-grid">
        <div className="skeleton stat-skeleton" />
        <div className="skeleton stat-skeleton" />
        <div className="skeleton stat-skeleton" />
        <div className="skeleton stat-skeleton" />
      </div>
    );
  }

  const items = [
    {
      label: "Total",
      value: stats.total || 0,
      icon: Mail,
      className: "",
    },
    {
      label: "Processed",
      value: stats.processed || 0,
      icon: CheckCircle2,
      className: "",
    },
    {
      label: "Urgent",
      value: stats.urgent || 0,
      icon: AlertCircle,
      className: "is-urgent",
    },
    {
      label: "Pending",
      value: stats.pending || 0,
      icon: Zap,
      className: "is-high",
    },
  ];

  return (
    <div className="stats-grid">
      {items.map((item, i) => (
        <div key={item.label} className={`stat-card ${item.className}`} style={{ animationDelay: `${i * 40}ms` }}>
          <div className="stat-card-value">{item.value}</div>
          <div className="stat-card-label">{item.label}</div>
        </div>
      ))}
    </div>
  );
}