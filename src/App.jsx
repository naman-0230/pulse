import { useEffect } from "react";
import {
  createBrowserRouter,
  RouterProvider,
  Outlet,
  ScrollRestoration,
} from "react-router-dom";
import { ToastProvider } from "./components/shared/Toast";
import { DialogProvider } from "./components/shared/Dialog";
import AppShell from "./components/layout/AppShell";
import AuthGate from "./components/auth/AuthGate";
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
import Search from "./pages/Search";

/**
 * Root layout — wraps every page with providers, shell, scroll restore
 */
function RootLayout() {
  return (
    <ToastProvider>
      <DialogProvider>
        <OfflineBanner />
        <UpdateBanner />
        <AuthGate>
          <AppShell>
            <Outlet />
          </AppShell>
        </AuthGate>
        <InstallPrompt />
        <ScrollRestoration
          getKey={(location) => location.pathname + location.search}
        />
      </DialogProvider>
    </ToastProvider>
  );
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "inbox", element: <Inbox /> },
      { path: "email/:id", element: <EmailDetail /> },
      { path: "thread/:id", element: <ThreadDetail /> },
      { path: "accounts", element: <Accounts /> },
      { path: "rules", element: <Rules /> },
      { path: "topics", element: <Topics /> },
      { path: "digests", element: <Digests /> },
      { path: "settings", element: <Settings /> },
      { path: "onboarding", element: <Onboarding /> },
      { path: "search", element: <Search /> },
    ],
  },
]);

export default function App() {
  useEffect(() => {
    initTheme();
  }, []);

  return <RouterProvider router={router} />;
}