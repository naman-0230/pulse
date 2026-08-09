import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { saveScroll, getScroll } from "../lib/scrollMemory";

export function useScrollRestore() {
  const location = useLocation();
  const key = location.pathname + location.search;
  const restoredRef = useRef(false);

  // Save scroll continuously
  useEffect(() => {
    restoredRef.current = false;
    let ticking = false;

    function onScroll() {
      if (!restoredRef.current) return; // don't save until we've restored (or determined no restore needed)
      if (!ticking) {
        requestAnimationFrame(() => {
          saveScroll(key, window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      // Save final position when leaving
      if (restoredRef.current) {
        saveScroll(key, window.scrollY);
      }
      window.removeEventListener("scroll", onScroll);
    };
  }, [key]);

  // Restore scroll — wait for content to be tall enough
  useEffect(() => {
    const saved = getScroll(key);

    if (saved <= 0) {
      window.scrollTo(0, 0);
      restoredRef.current = true;
      return;
    }

    // Poll for content height. Restore when scrollHeight >= saved + viewport
    // Try for up to 3 seconds
    let attempts = 0;
    const maxAttempts = 60; // 60 * 50ms = 3 seconds

    const interval = setInterval(() => {
      attempts++;
      const scrollable = document.documentElement.scrollHeight;
      const viewport = window.innerHeight;

      // If content is tall enough OR we've tried enough times
      if (scrollable >= saved + viewport || attempts >= maxAttempts) {
        window.scrollTo(0, saved);
        restoredRef.current = true;
        clearInterval(interval);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [key]);
}