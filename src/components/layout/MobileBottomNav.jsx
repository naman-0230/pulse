import { NavLink } from "react-router-dom";
import { LayoutDashboard, Inbox, Settings } from "lucide-react";

const BOTTOM_NAV = [
  { to: "/", label: "Home", icon: LayoutDashboard },
  { to: "/inbox", label: "Inbox", icon: Inbox },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function MobileBottomNav() {
  return (
    <nav className="mobile-bottom-nav">
      <div className="mobile-bottom-nav-inner">
        {BOTTOM_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              `mobile-bottom-link ${isActive ? "is-active" : ""}`
            }
          >
            <item.icon size={20} />
            {item.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}