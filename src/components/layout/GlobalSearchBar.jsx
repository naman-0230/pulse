import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

export default function GlobalSearchBar() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  // Keyboard shortcut: cmd/ctrl + K
  useEffect(() => {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        const input = document.getElementById("global-search-input");
        input?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    setQuery("");
  }

  return (
    <form onSubmit={handleSubmit} className="global-search">
      <Search size={14} className="global-search-icon" />
      <input
        id="global-search-input"
        type="text"
        className="global-search-input"
        placeholder="Search emails or ask a question…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <span className="global-search-hint">Ctrl+K</span>
    </form>
  );
}