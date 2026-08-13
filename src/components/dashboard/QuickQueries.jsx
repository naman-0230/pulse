import { useNavigate } from "react-router-dom";
import { AlertCircle, Wallet, Plane, Users, Zap } from "lucide-react";

const QUERIES = [
  { label: "Today's urgent", url: "/inbox?priority=urgent", icon: AlertCircle },
  { label: "This week's finance", url: "/inbox?category=finance", icon: Wallet },
  { label: "Travel emails", url: "/inbox?category=travel", icon: Plane },
  { label: "Unread from people", url: "/inbox?category=personal", icon: Users },
  { label: "Action needed", url: "/inbox?priority=high", icon: Zap },
];

export default function QuickQueries() {
  const navigate = useNavigate();

  return (
    <div>
      <div style={{ fontSize: 11, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 600, marginBottom: 8 }}>
        Quick views
      </div>
      <div className="quick-queries">
        {QUERIES.map((q) => (
          <button
            key={q.label}
            className="quick-query-btn"
            onClick={() => navigate(q.url)}
          >
            <q.icon size={11} />
            {q.label}
          </button>
        ))}
      </div>
    </div>
  );
}