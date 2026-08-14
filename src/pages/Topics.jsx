import { useState } from "react";
import { Plus, Trash2, Tag, Edit2, X, Check } from "lucide-react";
import { pulseApi } from "../lib/api";
import { useCachedFetch } from "../hooks/useCachedFetch";
import { cacheInvalidatePrefix } from "../lib/cache";
import { useToast } from "../components/shared/Toast";
import Button from "../components/shared/Button";
import Toggle from "../components/shared/Toggle";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import EmptyState from "../components/shared/EmptyState";
import { useDialog } from "../components/shared/Dialog";

function TopicForm({ initial, onCancel, onSaved }) {
  const toast = useToast();

  const [topic, setTopic] = useState(initial?.topic || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [keywords, setKeywords] = useState((initial?.keywords || []).join(", "));
  const [priorityBoost, setPriorityBoost] = useState(initial?.priority_boost || "");
  const [saving, setSaving] = useState(false);

  const isEdit = Boolean(initial?.id);

  async function handleSave() {
    if (!topic.trim()) {
      toast.error("Topic name required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        topic: topic.trim(),
        description: description.trim() || null,
        keywords: keywords.split(",").map((k) => k.trim()).filter(Boolean),
        priority_boost: priorityBoost || null,
      };
      if (isEdit) {
        await pulseApi.updateTopic(initial.id, payload);
        toast.success("Topic updated");
      } else {
        await pulseApi.createTopic(payload);
        toast.success("Topic added");
      }
      cacheInvalidatePrefix("topics:");
      onSaved();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rule-card" style={{ marginBottom: "var(--sp-4)" }}>
      <div className="rule-form-field">
        <label>Topic name</label>
        <input
          autoFocus
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. Job hunt, MongoDB Atlas, React project"
        />
      </div>
      <div className="rule-form-field">
        <label>Description (optional)</label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Context for the AI when this topic matches"
        />
      </div>
      <div className="rule-form-field">
        <label>Keywords (comma separated)</label>
        <input
          type="text"
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          placeholder="e.g. interview, resume, application, hiring"
        />
      </div>
      <div className="rule-form-field">
        <label>Boost priority when matched (optional)</label>
        <select
          value={priorityBoost}
          onChange={(e) => setPriorityBoost(e.target.value)}
        >
          <option value="">— No boost —</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
        </select>
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12 }}>
        <Button variant="soft" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button variant="accent" onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : isEdit ? "Save changes" : "Add topic"}
        </Button>
      </div>
    </div>
  );
}

export default function Topics() {
  const toast = useToast();
    const dialog = useDialog();
  const { data, loading } = useCachedFetch("topics:list", () => pulseApi.listTopics());
  const topics = data?.topics || [];
  const [addingNew, setAddingNew] = useState(false);
  const [editingId, setEditingId] = useState(null);

  async function handleDelete(topic) {
    const ok = await dialog.confirm({
      title: "Delete topic?",
      message: `"${topic.topic}" will be removed. Emails matching this topic will no longer get boosted priority.`,
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    try {
      await pulseApi.deleteTopic(topic.id);
      toast.success("Topic deleted");
      cacheInvalidatePrefix("topics:");
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleToggleActive(topic) {
    try {
      await pulseApi.updateTopic(topic.id, { is_active: !topic.is_active });
      cacheInvalidatePrefix("topics:");
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <span className="eyebrow">Memory</span>
          <h1 className="page-header-title">Topics</h1>
          <p className="page-header-subtitle">
            Areas Pulse should recognize and treat with extra attention
          </p>
        </div>
        <div className="page-header-actions">
          <Button
            variant="accent"
            onClick={() => {
              setAddingNew(true);
              setEditingId(null);
            }}
            disabled={addingNew}
          >
            <Plus size={13} /> New topic
          </Button>
        </div>
      </div>

      {addingNew && (
        <TopicForm
          onCancel={() => setAddingNew(false)}
          onSaved={() => setAddingNew(false)}
        />
      )}

      {loading ? (
        <LoadingSpinner page size="lg" />
      ) : topics.length === 0 && !addingNew ? (
        <EmptyState
          icon={Tag}
          title="No topics yet"
          description="Add topics like 'Job hunt' or 'React project' so Pulse can recognize related emails."
        />
      ) : (
        <div className="topics-list">
          {topics.map((topic) => {
            if (editingId === topic.id) {
              return (
                <TopicForm
                  key={topic.id}
                  initial={topic}
                  onCancel={() => setEditingId(null)}
                  onSaved={() => setEditingId(null)}
                />
              );
            }
            return (
              <div
                key={topic.id}
                className="topic-card"
                style={{ opacity: topic.is_active ? 1 : 0.5 }}
              >
                <div className="topic-card-header">
                  <div style={{ flex: 1 }}>
                    <div className="topic-name">{topic.topic}</div>
                    {topic.description && (
                      <div className="topic-meta">{topic.description}</div>
                    )}
                    {topic.keywords?.length > 0 && (
                      <div className="topic-meta">
                        Keywords: {topic.keywords.join(", ")}
                      </div>
                    )}
                    <div className="topic-meta">Hits: {topic.hit_count || 0}</div>
                  </div>
                  <Toggle
                    checked={topic.is_active}
                    onChange={() => handleToggleActive(topic)}
                  />
                </div>

                {topic.priority_boost && (
                  <div className="rule-actions-display">
                    <span className="rule-action-tag is-priority">
                      Boost to {topic.priority_boost}
                    </span>
                  </div>
                )}

                <div className="topic-card-actions">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingId(topic.id);
                      setAddingNew(false);
                    }}
                  >
                    <Edit2 size={11} /> Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(topic)}>
                    <Trash2 size={11} style={{ color: "var(--warn)" }} />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}