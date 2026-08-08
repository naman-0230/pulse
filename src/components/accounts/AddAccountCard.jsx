import { Plus } from "lucide-react";

export default function AddAccountCard({ onClick, disabled }) {
  return (
    <div
      className="add-account-card"
      onClick={disabled ? undefined : onClick}
      style={{
        opacity: disabled ? 0.5 : 1,
        pointerEvents: disabled ? "none" : "auto",
      }}
    >
      <div className="add-account-icon">
        <Plus size={22} />
      </div>
      <div className="add-account-title">Connect Gmail</div>
      <div className="add-account-desc">
        Link another Google account so Pulse can process its inbox
      </div>
    </div>
  );
}