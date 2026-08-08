import { useState, useEffect } from "react";
import { Search, X } from "lucide-react";

export default function InboxSearch({ value, onChange }) {
  const [local, setLocal] = useState(value || "");

  // Debounce input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (local !== value) onChange(local);
    }, 250);
    return () => clearTimeout(timer);
  }, [local, value, onChange]);

  // Sync from parent (e.g., URL changes)
  useEffect(() => {
    setLocal(value || "");
  }, [value]);

  return (
    <div className="inbox-search">
      <Search size={14} className="inbox-search-icon" />
      <input
        type="text"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        placeholder="Search by subject or sender..."
      />
      {local && (
        <button
          className="inbox-search-clear"
          onClick={() => {
            setLocal("");
            onChange("");
          }}
          aria-label="Clear search"
        >
          <X size={12} />
        </button>
      )}
    </div>
  );
}