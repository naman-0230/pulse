import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Search as SearchIcon, Sparkles, Send, ArrowRight } from "lucide-react";
import { pulseApi } from "../lib/api";
import { useToast } from "../components/shared/Toast";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import Button from "../components/shared/Button";
import StatusPill from "../components/shared/StatusPill";
import { relativeTime } from "../lib/utils";

const EXAMPLES_KEYWORD = [
  "invoice from last month",
  "meeting with Rahul",
  "flight booking",
  "job application",
];

const EXAMPLES_ASK = [
  "What did I miss this week?",
  "Any bills due this month?",
  "What did Amazon send me?",
  "Any urgent action items?",
];

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();

  const initialQ = searchParams.get("q") || "";
  const initialMode = searchParams.get("mode") || "keyword";

  const [mode, setMode] = useState(initialMode);
  const [query, setQuery] = useState(initialQ);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const runSearch = useCallback(async (q, m) => {
    if (!q?.trim()) return;
    setLoading(true);
    try {
      if (m === "ask") {
        const res = await pulseApi.askQuestion(q);
        setResults({ type: "ask", ...res });
      } else {
        const res = await pulseApi.searchEmails(q);
        setResults({ type: "keyword", ...res });
      }
    } catch (err) {
      const msg = err.message || "Search failed";
      if (msg.includes("Too many requests")) {
        toast.error("Rate limited. Wait a moment and try again.");
      } else if (msg.includes("json_validate_failed") || msg.includes("Failed to generate")) {
        toast.error("AI couldn't process that query. Try rephrasing.");
      } else {
        toast.error(msg);
      }
      setResults(null);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Run search when URL params change
  useEffect(() => {
    if (initialQ) runSearch(initialQ, initialMode);
  }, [initialQ, initialMode, runSearch]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchParams({ q: query.trim(), mode });
    runSearch(query.trim(), mode);
  }

  function handleExample(example) {
    setQuery(example);
    setSearchParams({ q: example, mode });
    runSearch(example, mode);
  }

  function switchMode(newMode) {
    setMode(newMode);
    if (query) {
      setSearchParams({ q: query, mode: newMode });
      runSearch(query, newMode);
    }
  }

  return (
    <div className="search-page">
      <div className="page-header">
        <div className="page-header-left">
          <span className="eyebrow">Find</span>
          <h1 className="page-header-title">Search</h1>
        </div>
      </div>

      {/* Mode tabs */}
      <div className="search-tabs">
        <button
          className={`search-tab ${mode === "keyword" ? "is-active" : ""}`}
          onClick={() => switchMode("keyword")}
        >
          <SearchIcon size={11} style={{ display: "inline", marginRight: 4, verticalAlign: "middle" }} />
          Keyword
        </button>
        <button
          className={`search-tab ${mode === "ask" ? "is-active" : ""}`}
          onClick={() => switchMode("ask")}
        >
          <Sparkles size={11} style={{ display: "inline", marginRight: 4, verticalAlign: "middle" }} />
          Ask Pulse
        </button>
      </div>

      {/* Search input */}
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          className="search-input-large"
          placeholder={
            mode === "ask"
              ? "e.g. What did I miss this week?"
              : "Search subjects, senders, content…"
          }
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </form>

      {/* Examples if no query */}
      {!query && (
        <div>
          <div className="ask-sources-label" style={{ marginBottom: 12 }}>
            {mode === "ask" ? "Try asking" : "Try searching for"}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {(mode === "ask" ? EXAMPLES_ASK : EXAMPLES_KEYWORD).map((ex) => (
              <button
                key={ex}
                type="button"
                className="ask-example"
                onClick={() => handleExample(ex)}
              >
                {ex}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && <LoadingSpinner page />}

      {/* Ask results */}
      {!loading && results?.type === "ask" && (
        <>
          <div className="ask-answer-card">
            <div className="ask-answer-label">
              <Sparkles size={12} /> Pulse
            </div>
            <div className="ask-answer-text">{results.answer}</div>
          </div>

          {results.sources?.length > 0 && (
            <>
              <div className="ask-sources-label">Based on these emails</div>
              {results.sources.map((s, i) => (
                <div
                  key={s.id}
                  className="search-result-card"
                  onClick={() =>
                    navigate(s.threadId ? `/thread/${s.threadId}` : `/email/${s.id}`)
                  }
                >
                  <div className="search-result-title">
                    [{i + 1}] {s.subject || "(no subject)"}
                  </div>
                  <div className="search-result-meta">
                    <span>{s.from}</span>
                    <span>·</span>
                    <span>{relativeTime(s.receivedAt)}</span>
                    {s.priority && s.priority !== "normal" && (
                      <StatusPill tone={s.priority}>{s.priority}</StatusPill>
                    )}
                  </div>
                </div>
              ))}
            </>
          )}
        </>
      )}

      {/* Keyword results */}
      {!loading && results?.type === "keyword" && (
        <>
          <div className="search-results-count">
            {results.total} result{results.total === 1 ? "" : "s"} for "{results.query}"
          </div>
          {results.results.length === 0 ? (
            <div className="search-empty">
              <h3>No matches</h3>
              <p>Try different keywords or switch to "Ask Pulse" for natural questions.</p>
            </div>
          ) : (
            results.results.map((r) => (
              <div
                key={r.id}
                className="search-result-card"
                onClick={() =>
                  navigate(r.pulse_thread_id ? `/thread/${r.pulse_thread_id}` : `/email/${r.id}`)
                }
              >
                <div className="search-result-title">
                  {r.subject || "(no subject)"}
                </div>
                <div className="search-result-meta">
                  <span>{r.from_name || r.from_email}</span>
                  <span>·</span>
                  <span>{relativeTime(r.received_at)}</span>
                  {r.ai_priority && r.ai_priority !== "normal" && (
                    <StatusPill tone={r.ai_priority}>{r.ai_priority}</StatusPill>
                  )}
                </div>
                {r.snippet_highlighted && (
                  <div
                    className="search-result-snippet"
                    dangerouslySetInnerHTML={{ __html: r.snippet_highlighted }}
                  />
                )}
              </div>
            ))
          )}
        </>
      )}
    </div>
  );
}