import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { saveScroll, getScroll } from "../lib/scrollMemory";

/**
 * Auto-save scroll position for the current route
 * Restore on back navigation, reset on forward navigation
 *
 * Uses navigation type:
 *   POP  → back/forward button → restore
 *   PUSH → new nav → start at top
 *   REPLACE → same
 */
export function useScrollRestore() {
  const location = useLocation();
  const navType = useNavigationType();
  const key = location.pathname + location.search;

  // On mount / route change: restore or reset
  useEffect(() => {
    if (navType === "POP") {
      const y = getScroll(key);
      // Delay to let content render first
      requestAnimationFrame(() => {
        window.scrollTo(0, y);
      });
    } else {
      // New navigation → start at top
      window.scrollTo(0, 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // On scroll: save position (throttled)
  useEffect(() => {
    let ticking = false;
    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(() => {
          saveScroll(key, window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [key]);
}