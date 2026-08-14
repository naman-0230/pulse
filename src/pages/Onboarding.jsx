import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Sparkles, Check, ArrowRight } from "lucide-react";
import Logo from "../components/shared/Logo";
import Button from "../components/shared/Button";
import { pulseApi } from "../lib/api";
import { useDialog } from "../components/shared/Dialog";

const STEPS = [
  {
    icon: Sparkles,
    title: "Welcome to Pulse",
    subtitle:
      "Your AI-powered email assistant. Pulse reads, summarizes, and helps you act on your inbox.",
    cta: "Get started",
  },
  {
    icon: Mail,
    title: "Connect your Gmail",
    subtitle:
      "Pulse needs access to your Gmail account(s) to start processing emails. You can connect multiple accounts and manage them anytime.",
    cta: "Connect Gmail",
  },
  {
    icon: Check,
    title: "You're all set",
    subtitle:
      "Head to the dashboard to see your first digest. Rules, topics, and other settings can be adjusted anytime.",
    cta: "Open Dashboard",
  },
];


export default function Onboarding() {
  const navigate = useNavigate();
  const dialog = useDialog();
  const [step, setStep] = useState(0);

  const current = STEPS[step];
  const Icon = current.icon;
  const isLast = step === STEPS.length - 1;

  async function handleNext() {
    if (step === 1) {
      // Connect Gmail
      try {
        
        const res = await pulseApi.connectAccountUrl();
        window.open(res.url, "_blank", "width=600,height=700");
        // Move to next after opening
        setStep(step + 1);
      } catch {
        dialog.alert({
          title: "Connection failed",
          message: "Could not open Google OAuth. Please try again.",
        });
      }
    } else if (isLast) {
      localStorage.setItem("pulse_onboarding_done", "true");
      navigate("/");
    } else {
      setStep(step + 1);
    }
  }

  function skip() {
    localStorage.setItem("pulse_onboarding_done", "true");
    navigate("/");
  }

  return (
    <div className="onboarding-shell">
      <div className="onboarding-card">
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
          <Logo size="lg" />
        </div>

        <div className="onboarding-steps">
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={`onboarding-step-dot ${
                i === step ? "is-active" : i < step ? "is-done" : ""
              }`}
            />
          ))}
        </div>

        <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "var(--accent-soft)",
              color: "var(--accent-strong)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon size={24} />
          </div>
        </div>

        <h1 className="onboarding-title">{current.title}</h1>
        <p className="onboarding-subtitle">{current.subtitle}</p>

        <div className="onboarding-actions">
          {!isLast && (
            <Button variant="ghost" onClick={skip}>
              Skip
            </Button>
          )}
          <Button variant="accent" onClick={handleNext} fullWidth={isLast}>
            {current.cta} <ArrowRight size={13} />
          </Button>
        </div>
      </div>
    </div>
  );
}