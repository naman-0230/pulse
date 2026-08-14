import { useState } from "react";
import { Plus, Trash2, Edit2, Check, X as XIcon } from "lucide-react";
import { pulseApi } from "../lib/api";
import { useCachedFetch } from "../hooks/useCachedFetch";
import { cacheInvalidatePrefix } from "../lib/cache";
import { useToast } from "../components/shared/Toast";
import Button from "../components/shared/Button";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import EmptyState from "../components/shared/EmptyState";
import CreateRuleModal from "../components/email/CreateRuleModal";
import { Filter } from "lucide-react";
import { useDialog } from "../components/shared/Dialog";

export default function Rules() {
  const toast = useToast();
  const dialog = useDialog();
  const { data, loading } = useCachedFetch("rules:list", () =>
    pulseApi.listRules()
  );
  const rules = data?.rules || [];
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState(null);

  async function handleDelete(rule) {
    const ok = await dialog.confirm({
      title: "Delete rule?",
      message: `The rule for "${rule.match_pattern}" will be removed permanently.`,
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    try {
      await pulseApi.deleteRule(rule.id);
      toast.success("Rule deleted");
      cacheInvalidatePrefix("rules:");
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleToggleActive(rule) {
    try {
      await pulseApi.updateRule(rule.id, { is_active: !rule.is_active });
      cacheInvalidatePrefix("rules:");
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <span className="eyebrow">Automation</span>
          <h1 className="page-header-title">Sender Rules</h1>
          <p className="page-header-subtitle">
            Auto-apply actions when emails match a pattern
          </p>
        </div>
        <div className="page-header-actions">
          <Button variant="accent" onClick={() => setModalOpen(true)}>
            <Plus size={13} /> New rule
          </Button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner page size="lg" />
      ) : rules.length === 0 ? (
        <EmptyState
          icon={Filter}
          title="No rules yet"
          description="Create rules to automatically categorize, prioritize, or skip emails from specific senders."
          action={
            <Button variant="accent" onClick={() => setModalOpen(true)}>
              Create your first rule
            </Button>
          }
        />
      ) : (
        <div className="rules-list">
          {rules.map((rule) => (
            <div
              key={rule.id}
              className="rule-card"
              style={{ opacity: rule.is_active ? 1 : 0.5 }}
            >
              <div className="rule-card-header">
                <div style={{ flex: 1 }}>
                  <div className="rule-pattern">{rule.match_pattern}</div>
                  <div className="rule-meta">
                    Match type: {rule.match_type} · Hits: {rule.hit_count || 0}
                    {rule.last_hit_at && ` · Last hit: ${new Date(rule.last_hit_at).toLocaleDateString()}`}
                  </div>
                </div>
                <button
                  onClick={() => handleToggleActive(rule)}
                  style={{
                    background: rule.is_active ? "var(--success-soft)" : "var(--soft)",
                    color: rule.is_active ? "var(--success)" : "var(--muted)",
                    padding: "3px 8px",
                    borderRadius: 999,
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                >
                  {rule.is_active ? "Active" : "Paused"}
                </button>
              </div>

              <div className="rule-actions-display">
                {rule.skip_ai && (
                  <span className="rule-action-tag is-skip">Skip AI</span>
                )}
                {rule.auto_archive && (
                  <span className="rule-action-tag is-archive">Auto-archive</span>
                )}
                {rule.set_priority && (
                  <span className="rule-action-tag is-priority">
                    Priority → {rule.set_priority}
                  </span>
                )}
                {rule.set_category && (
                  <span className="rule-action-tag">Category → {rule.set_category}</span>
                )}
                {rule.add_tags?.length > 0 && (
                  <span className="rule-action-tag">Tags → {rule.add_tags.join(", ")}</span>
                )}
              </div>

              {rule.note && (
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: "var(--sp-2)", fontStyle: "italic" }}>
                  {rule.note}
                </div>
              )}

              <div className="rule-card-actions">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditingRule(rule);
                    setModalOpen(true);
                  }}
                >
                  <Edit2 size={11} /> Edit
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(rule)}>
                  <Trash2 size={11} style={{ color: "var(--warn)" }} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <CreateRuleModal
          existing={editingRule}
          onClose={() => {
            setModalOpen(false);
            setEditingRule(null);
          }}
          onSaved={() => {
            cacheInvalidatePrefix("rules:");
            setModalOpen(false);
            setEditingRule(null);
          }}
        />
      )}
    </>
  );
}