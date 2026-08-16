import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import Sidebar from "./Sidebar";
import MobileTopBar from "./MobileTopBar";
import MobileBottomNav from "./MobileBottomNav";
import GlobalSearchBar from "./GlobalSearchBar";

export default function AppShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

 

  const prevPath = useRef(location.pathname);
  const navType = useNavigationType();

  useEffect(() => {
    setSidebarOpen(false);

    const currentPath = location.pathname + location.search;
    const previousPath = prevPath.current;

    // Save scroll position of page we're LEAVING
    if (previousPath !== currentPath) {
      sessionStorage.setItem(
        `scroll:${previousPath}`,
        String(window.scrollY || document.documentElement.scrollTop || 0)
      );
    }

    // Restore or reset scroll for new page
    if (navType === "POP") {
      // Back/forward: restore saved position
      const saved = parseInt(sessionStorage.getItem(`scroll:${currentPath}`) || "0", 10);
      // Retry multiple times as content loads async
      const timers = [0, 50, 150, 300, 600].map((delay) =>
        setTimeout(() => {
          if (document.documentElement.scrollHeight > saved) {
            window.scrollTo(0, saved);
          }
        }, delay)
      );
      return () => timers.forEach(clearTimeout);
    } else {
      // New navigation: scroll to top
      window.scrollTo(0, 0);
    }

    prevPath.current = currentPath;
  }, [location.pathname, location.search, navType]);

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