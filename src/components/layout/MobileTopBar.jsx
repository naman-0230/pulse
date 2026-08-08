import { Menu } from "lucide-react";
import Logo from "../shared/Logo";
import ThemeToggle from "../shared/ThemeToggle";

export default function MobileTopBar({ onMenuClick }) {
  return (
    <header className="mobile-top-bar">
      <button
        className="mobile-menu-btn"
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>
      <Logo size="sm" />
      <ThemeToggle />
    </header>
  );
}