import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Copy, Check, Eye, EyeOff } from "lucide-react";
import Button from "../components/shared/Button";
import Logo from "../components/shared/Logo";
import { setupPassword, verifySetup } from "../lib/auth";

export default function Setup({ onSuccess }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: password, 2: QR + verify
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [qr, setQr] = useState("");
  const [secret, setSecret] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (password !== passwordConfirm) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const res = await setupPassword(password);
      setQr(res.qr);
      setSecret(res.secret);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e) {
    e.preventDefault();
    setError("");

    if (totpCode.length !== 6) {
      setError("Enter the 6-digit code");
      return;
    }

    setLoading(true);
    try {
      await verifySetup(totpCode);
      // Setup done. Redirect to login.
      if (onSuccess) onSuccess();
      else {
        navigate("/login");
        window.location.reload();
      }
    } catch (err) {
      setError(err.message);
      setTotpCode("");
    } finally {
      setLoading(false);
    }
  }

  function copySecret() {
    navigator.clipboard.writeText(secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <Logo size="lg" />
        </div>

        <div className="setup-steps">
          <span className={`setup-step-dot ${step === 1 ? "is-active" : "is-done"}`} />
          <span className={`setup-step-dot ${step === 2 ? "is-active" : ""}`} />
        </div>

        {step === 1 && (
          <>
            <h1 className="auth-title">Set up Pulse</h1>
            <p className="auth-subtitle">
              Create a master password. This protects everything.
            </p>

            <form className="auth-form" onSubmit={handlePasswordSubmit}>
              <div className="auth-field">
                <label className="auth-field-label">Master password</label>
                <div className="auth-input-wrap">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="auth-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    autoFocus
                    autoComplete="new-password"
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
                <label className="auth-field-label">Confirm password</label>
                <div className="auth-input-wrap">
                  <input
                    type={showConfirm ? "text" : "password"}
                    className="auth-input"
                    value={passwordConfirm}
                    onChange={(e) => setPasswordConfirm(e.target.value)}
                    placeholder="Same as above"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="auth-input-eye"
                    onClick={() => setShowConfirm(!showConfirm)}
                    tabIndex={-1}
                    aria-label={showConfirm ? "Hide password" : "Show password"}
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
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
                {loading ? "Setting up..." : "Continue"}
              </Button>
            </form>
          </>
        )}

        {step === 2 && (
          <>
            <h1 className="auth-title">Add two-factor auth</h1>
            <p className="auth-subtitle">
              Scan this QR code with Google Authenticator, Authy, or any TOTP app on your phone.
            </p>

            <div className="setup-qr-container">
              <img src={qr} alt="TOTP QR code" />
              <div className="setup-qr-hint">
                Can't scan? Enter this secret manually:
              </div>
              <div
                className="setup-secret"
                onClick={copySecret}
                style={{ cursor: "pointer" }}
              >
                {secret}
              </div>
              <button
                type="button"
                onClick={copySecret}
                style={{
                  fontSize: 11,
                  color: "var(--muted)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                {copied ? <Check size={11} /> : <Copy size={11} />}
                {copied ? "Copied" : "Copy secret"}
              </button>
            </div>

            <div className="setup-warning">
              Save this secret somewhere safe. You'll need it if you lose your phone.
            </div>

            <form className="auth-form" onSubmit={handleVerify} style={{ marginTop: "var(--sp-4)" }}>
              <div className="auth-field">
                <label className="auth-field-label">
                  Enter the code from your app to confirm
                </label>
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
                  autoFocus
                  autoComplete="one-time-code"
                />
              </div>

              {error && <div className="auth-error">{error}</div>}

              <Button
                variant="accent"
                size="lg"
                fullWidth
                disabled={loading}
                className="auth-submit"
                type="submit"
              >
                {loading ? "Verifying..." : "Complete setup"}
              </Button>
            </form>
          </>
        )}

        <div className="auth-footer">
          One-time setup · You'll only need password + code from here on
        </div>
      </div>
    </div>
  );
}