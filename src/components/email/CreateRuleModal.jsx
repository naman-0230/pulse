import { useState } from "react";
import { X } from "lucide-react";
import Button from "../shared/Button";
import Toggle from "../shared/Toggle";
import { pulseApi } from "../../lib/api";
import { useToast } from "../shared/Toast";

const PRIORITIES = ["", "urgent", "high", "normal", "low", "promotional"];
const CATEGORIES = ["", "work", "personal", "finance", "travel", "promotional", "social", "newsletter", "security", "other"];

export default function CreateRuleModal({ existing, onClose, onSaved, prefillSender }) {
  const toast = useToast();
  const [pattern, setPattern] = useState(existing?.match_pattern || prefillSender || "");
  const [matchType, setMatchType] = useState(existing?.match_type || "exact");
  const [setPriority, setSetPriority] = useState(existing?.set_priority || "");
  const [setCategory, setSetCategory] = useState(existing?.set_category || "");
  const [skipAi, setSkipAi] = useState(existing?.skip_ai || false);
  const [autoArchive, setAutoArchive] = useState(existing?.auto_archive || false);
  const [addTags, setAddTags] = useState((existing?.add_tags || []).join(", "));
  const [note, setNote] = useState(existing?.note || "");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!pattern.trim()) {
      toast.error("Pattern required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        match_pattern: pattern.trim(),
        match_type: matchType,
        set_priority: setPriority || null,
        set_category: setCategory || null,
        skip_ai: skipAi,
        auto_archive: autoArchive,
        add_tags: addTags.split(",").map((t) => t.trim()).filter(Boolean),
        note: note.trim() || null,
      };
      if (existing) {
        await pulseApi.updateRule(existing.id, payload);
      } else {
        await pulseApi.createRule(payload);
      }
      toast.success(existing ? "Rule updated" : "Rule created");
      onSaved();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="create-rule-overlay" onClick={onClose}>
      <div className="create-rule-dialog" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--sp-4)" }}>
          <h2>{existing ? "Edit rule" : "New sender rule"}</h2>
          <button onClick={onClose} style={{ padding: 4 }}>
            <X size={16} />
          </button>
        </div>

        <div className="rule-form-field">
          <label>Match pattern</label>
          <input
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            placeholder="e.g. noreply@ads.com OR ads.com"
            autoFocus
          />
        </div>

        <div className="rule-form-field">
          <label>Match type</label>
          <select value={matchType} onChange={(e) => setMatchType(e.target.value)}>
            <option value="exact">Exact email address</option>
            <option value="domain">Entire domain</option>
            <option value="contains">Contains (substring)</option>
          </select>
        </div>

        <div className="rule-form-toggles">
          <div className="rule-form-toggle">
            <span className="rule-form-toggle-label">Skip AI processing</span>
            <Toggle checked={skipAi} onChange={setSkipAi} />
          </div>
          <div className="rule-form-toggle">
            <span className="rule-form-toggle-label">Auto-archive on arrival</span>
            <Toggle checked={autoArchive} onChange={setAutoArchive} />
          </div>
        </div>

        <div className="rule-form-field">
          <label>Set priority to (optional)</label>
          <select value={setPriority} onChange={(e) => setSetPriority(e.target.value)}>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p || "— No change —"}
              </option>
            ))}
          </select>
        </div>

        <div className="rule-form-field">
          <label>Set category to (optional)</label>
          <select value={setCategory} onChange={(e) => setSetCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c || "— No change —"}
              </option>
            ))}
          </select>
        </div>

        <div className="rule-form-field">
          <label>Add tags (comma separated)</label>
          <input
            type="text"
            value={addTags}
            onChange={(e) => setAddTags(e.target.value)}
            placeholder="e.g. promo, personal"
          />
        </div>

        <div className="rule-form-field">
          <label>Note (optional)</label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Why did you create this rule?"
          />
        </div>

        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: "var(--sp-4)" }}>
          <Button variant="soft" onClick={onClose}>Cancel</Button>
          <Button variant="accent" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : existing ? "Save" : "Create rule"}
          </Button>
        </div>
      </div>
    </div>
  );
}