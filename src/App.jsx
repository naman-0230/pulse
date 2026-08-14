import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { ToastProvider } from "./components/shared/Toast";
import { DialogProvider } from "./components/shared/Dialog";
import AppShell from "./components/layout/AppShell";
import AuthGate from "./components/auth/AuthGate";
import PageTransition from "./components/shared/PageTransition";
import InstallPrompt from "./components/shared/InstallPrompt";
import UpdateBanner from "./components/shared/UpdateBanner";
import OfflineBanner from "./components/shared/OfflineBanner";
import Dashboard from "./pages/Dashboard";
import Inbox from "./pages/Inbox";
import EmailDetail from "./pages/EmailDetail";
import ThreadDetail from "./pages/ThreadDetail";
import Accounts from "./pages/Accounts";
import Settings from "./pages/Settings";
import Rules from "./pages/Rules";
import Topics from "./pages/Topics";
import Digests from "./pages/Digests";
import Onboarding from "./pages/Onboarding";
import { initTheme } from "./lib/theme";

function AnimatedRoutes() {
  const location = useLocation();
  const onboardingDone = localStorage.getItem("pulse_onboarding_done") === "true";

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/" element={<PageTransition><Dashboard /></PageTransition>} />
        <Route path="/inbox" element={<PageTransition><Inbox /></PageTransition>} />
        <Route path="/email/:id" element={<PageTransition><EmailDetail /></PageTransition>} />
        <Route path="/thread/:id" element={<PageTransition><ThreadDetail /></PageTransition>} />
        <Route path="/accounts" element={<PageTransition><Accounts /></PageTransition>} />
        <Route path="/rules" element={<PageTransition><Rules /></PageTransition>} />
        <Route path="/topics" element={<PageTransition><Topics /></PageTransition>} />
        <Route path="/digests" element={<PageTransition><Digests /></PageTransition>} />
        <Route path="/settings" element={<PageTransition><Settings /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  useEffect(() => {
    initTheme();
  }, []);

  return (
    <ToastProvider>
      <DialogProvider>
        <BrowserRouter>
        <OfflineBanner />
        <UpdateBanner />
        <AuthGate>
          <AppShell>
            <AnimatedRoutes />
          </AppShell>
        </AuthGate>
          <InstallPrompt />
        </BrowserRouter>
      </DialogProvider>
    </ToastProvider>
  );
}