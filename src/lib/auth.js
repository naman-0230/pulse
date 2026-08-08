import { pulseApi, setToken, getToken } from "./api";

/**
 * Check if user is authenticated and setup is complete
 * Returns: { authenticated, setup, totpVerified }
 */
export async function checkAuthStatus() {
  const status = await pulseApi.authStatus();
  const token = getToken();
  return {
    setup: status.setup,
    totpVerified: status.totpVerified,
    authenticated: !!token && status.setup && status.totpVerified,
    hasToken: !!token,
  };
}

/**
 * Login and store token
 */
export async function login(password, totpCode, deviceLabel) {
  const res = await pulseApi.login(password, totpCode, deviceLabel);
  setToken(res.token);
  return res;
}

/**
 * Logout: clear token and call backend
 */
export async function logout() {
  try {
    await pulseApi.logout();
  } catch {
    // ignore backend errors during logout
  }
  setToken(null);
}

/**
 * Setup: create master password (returns QR + secret)
 */
export async function setupPassword(password) {
  // Direct call since setup endpoint isn't in pulseApi
  const res = await fetch(
    `${import.meta.env.VITE_API_URL || "http://localhost:4000"}/auth/setup`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    }
  );
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || "Setup failed");
  }
  return res.json();
}

/**
 * Verify TOTP after setup
 */
export async function verifySetup(totpCode) {
  const res = await fetch(
    `${import.meta.env.VITE_API_URL || "http://localhost:4000"}/auth/verify-setup`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ totpCode }),
    }
  );
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || "Verification failed");
  }
  return res.json();
}

/**
 * Get a friendly device label from the browser
 */
export function getDeviceLabel() {
  const ua = navigator.userAgent;
  let os = "Unknown";
  if (/Windows/i.test(ua)) os = "Windows";
  else if (/Mac/i.test(ua)) os = "Mac";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad/i.test(ua)) os = "iOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  let browser = "Browser";
  if (/Edg/i.test(ua)) browser = "Edge";
  else if (/Chrome/i.test(ua)) browser = "Chrome";
  else if (/Firefox/i.test(ua)) browser = "Firefox";
  else if (/Safari/i.test(ua)) browser = "Safari";
  else if (/Brave/i.test(ua)) browser = "Brave";

  return `${browser} on ${os}`;
}