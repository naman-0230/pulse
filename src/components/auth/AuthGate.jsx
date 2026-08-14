import { useEffect, useState } from "react";
import { checkAuthStatus } from "../../lib/auth";
import Login from "../../pages/Login";
import Setup from "../../pages/Setup";
import LoadingSpinner from "../shared/LoadingSpinner";

export default function AuthGate({ children }) {
  const [state, setState] = useState({ loading: true });

  async function check() {
    try {
      const status = await checkAuthStatus();
      setState({ loading: false, ...status });
    } catch (err) {
      // Offline or network error — check if we have a stored token
      const hasToken = !!localStorage.getItem("pulse_auth_token");
      if (hasToken) {
        // Assume authenticated when offline — better UX than forcing re-login
        setState({
          loading: false,
          authenticated: true,
          setup: true,
          totpVerified: true,
          hasToken: true,
          offline: true,
        });
      } else {
        setState({
          loading: false,
          authenticated: false,
          setup: false,
          error: err.message,
        });
      }
    }
  }

  useEffect(() => {
    check();
  }, []);

  if (state.loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // No setup done yet → force setup
  if (!state.setup || !state.totpVerified) {
    return <Setup onSuccess={check} />;
  }

  // Setup done but no token → login
  if (!state.authenticated) {
    return <Login onSuccess={check} />;
  }

  // Authenticated → show app
  return children;
}