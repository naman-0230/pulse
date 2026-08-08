import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import Button from "../components/shared/Button";
import Logo from "../components/shared/Logo";
import { login, getDeviceLabel } from "../lib/auth";

export default function Login({ onSuccess }) {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!password || !totpCode) {
      setError("Both fields required");
      return;
    }

    if (totpCode.length !== 6) {
      setError("TOTP code must be 6 digits");
      return;
    }

    setLoading(true);
    try {
      await login(password, totpCode, getDeviceLabel());
      if (onSuccess) onSuccess();
      else navigate("/");
    } catch (err) {
      setError(err.message || "Login failed");
      setTotpCode("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <Logo size="lg" />
        </div>

        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">
          Enter your master password and 6-digit code from your authenticator app
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label className="auth-field-label">Master password</label>
            <div className="auth-input-wrap">
              <input
                type={showPassword ? "text" : "password"}
                className="auth-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoFocus
                autoComplete="current-password"
              />
              <button
                type="button"
                className="auth-input-eye"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="auth-field">
            <label className="auth-field-label">Authenticator code</label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              className="auth-input auth-input-totp"
              value={totpCode}
              onChange={(e) =>
                setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="000000"
              maxLength={6}
              autoComplete="one-time-code"
            />
          </div>

          {error && <div className="auth-error">{error}</div>}

          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={loading}
            className="auth-submit"
            type="submit"
          >
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <div className="auth-footer">
          Personal email assistant · Private access only
        </div>
      </div>
    </div>
  );
}