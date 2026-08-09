import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastProvider } from "./components/shared/Toast";
import AppShell from "./components/layout/AppShell";
import AuthGate from "./components/auth/AuthGate";

import Dashboard from "./pages/Dashboard";
import Inbox from "./pages/Inbox";
import EmailDetail from "./pages/EmailDetail";
import Accounts from "./pages/Accounts";
import Settings from "./pages/Settings";
import ThreadDetail from "./pages/ThreadDetail";
import { initTheme } from "./lib/theme";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/inbox" element={<Inbox />} />
      <Route path="/email/:id" element={<EmailDetail />} />
      <Route path="/thread/:id" element={<ThreadDetail />} />
      <Route path="/accounts" element={<Accounts />} />
      <Route path="/settings" element={<Settings />} />
    </Routes>
  );
}

export default function App() {
  useEffect(() => {
    initTheme();
  }, []);

  return (
    <ToastProvider>
      <BrowserRouter>
        <AuthGate>
          <AppShell>
            <AppRoutes />
          </AppShell>
        </AuthGate>
      </BrowserRouter>
    </ToastProvider>
  );
}