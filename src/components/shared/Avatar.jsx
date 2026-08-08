import { initials } from "../../lib/utils";

/**
 * Deterministic tint based on string hash
 */
function tintFor(str) {
  if (!str) return 0;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % 8;
}

export default function Avatar({ name, email, size = "md" }) {
  const key = name || email || "?";
  const tint = tintFor(email || name || "");
  const sizeClass = size === "sm" ? "avatar-sm" : size === "lg" ? "avatar-lg" : "";

  return (
    <span
      className={`avatar avatar-tint-${tint} ${sizeClass}`}
      title={name || email}
    >
      {initials(name || email)}
    </span>
  );
}