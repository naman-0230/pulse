import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { saveScroll, getScroll } from "../lib/scrollMemory";

/**
 * Simple, reliable scroll restore
 * - Saves scroll position for current URL on scroll (throttled)
 * - On URL change: if we have a saved position → restore, else → scroll to top
 * - No dependency on navigation type
 */
export function useScrollRestore() {
  const location = useLocation();
  const key = location.pathname + location.search;

  // Save scroll on scroll event
  useEffect(() => {
    let ticking = false;
    let lastY = 0;

    function onScroll() {
      lastY = window.scrollY;
      if (!ticking) {
        requestAnimationFrame(() => {
          saveScroll(key, lastY);
          ticking = false;
        });
        ticking = true;
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      // Force save current position when leaving this URL
      saveScroll(key, window.scrollY);
      window.removeEventListener("scroll", onScroll);
    };
  }, [key]);

  // Restore scroll on URL change
  useEffect(() => {
    const saved = getScroll(key);

    if (saved > 0) {
      // Multiple attempts to handle async content loading
      const timers = [];
      const attempts = [0, 50, 150, 350, 700];
      attempts.forEach((delay) => {
        timers.push(
          setTimeout(() => {
            // Only scroll if user hasn't manually scrolled to a different position
            const current = window.scrollY;
            const diff = Math.abs(current - saved);
            if (diff > 50) {
              window.scrollTo(0, saved);
            }
          }, delay)
        );
      });
      return () => timers.forEach(clearTimeout);
    } else {
      window.scrollTo(0, 0);
    }
  }, [key]);
}