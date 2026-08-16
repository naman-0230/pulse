import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Inbox,
  Mail,
  Settings,
  LogOut,
  Filter,
  Tag,
  BarChart3,
  Search,
} from "lucide-react";
import Logo from "../shared/Logo";
import ThemeToggle from "../shared/ThemeToggle";
import AutoSyncStatus from "../shared/AutoSyncStatus";
import { logout } from "../../lib/auth";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/inbox", label: "Inbox", icon: Inbox },
  { to: "/search", label: "Search", icon: Search },
  { to: "/digests", label: "Digests", icon: BarChart3 },
  { to: "/accounts", label: "Accounts", icon: Mail },
  { to: "/rules", label: "Rules", icon: Filter },
  { to: "/topics", label: "Topics", icon: Tag },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar({ isOpen, onLinkClick }) {
  return (
    <aside className={`sidebar ${isOpen ? "is-open" : ""}`}>
      <div className="sidebar-brand">
        <Logo />
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            onClick={onLinkClick}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "is-active" : ""}`
            }
          >
            <span className="sidebar-link-icon">
              <item.icon size={16} />
            </span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div style={{ padding: "0 var(--sp-3) var(--sp-3)" }}>
        <AutoSyncStatus />
      </div>

      <div className="sidebar-footer">
        <button
          className="logout-btn"
          onClick={async () => {
            await logout();
            window.location.href = "/";
          }}
          title="Sign out"
        >
          <LogOut size={11} /> Sign out
        </button>
        <ThemeToggle />
      </div>
    </aside>
  );
}