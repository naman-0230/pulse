import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import MobileTopBar from "./MobileTopBar";
import MobileBottomNav from "./MobileBottomNav";
import GlobalSearchBar from "./GlobalSearchBar";

export default function AppShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

 

  // Close sidebar when route changes
  useEffect(() => {
    setSidebarOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Close sidebar on Escape
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") setSidebarOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onLinkClick={() => setSidebarOpen(false)}
      />

      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay ${sidebarOpen ? "is-open" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      <div>
        <MobileTopBar onMenuClick={() => setSidebarOpen(true)} />
        <div
          style={{
            padding: "12px 24px 0",
            borderBottom: "1px solid var(--soft-line)",
            paddingBottom: 12,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <GlobalSearchBar />
        </div>
        <main className="main-content">{children}</main>
        <MobileBottomNav />
      </div>
    </div>
  );
}