import { useState, useCallback, useMemo } from "react";
import { useCachedFetch } from "../hooks/useCachedFetch";
import { invalidateThreads, invalidateAccounts } from "../lib/cache";
import { useSearchParams } from "react-router-dom";
import { RefreshCw, Archive, ListTodo, X } from "lucide-react";
import { pulseApi } from "../lib/api";
import { useToast } from "../components/shared/Toast";
import Button from "../components/shared/Button";
import InboxToolbar from "../components/inbox/InboxToolbar";
import InboxList from "../components/inbox/InboxList";
import ThreadListItem from "../components/inbox/ThreadListItem";
import EmptyState from "../components/shared/EmptyState";



export default function Inbox() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL-synced state
  const priority = searchParams.get("priority");
  const category = searchParams.get("category");
  const accountId = searchParams.get("account");
  const sort = searchParams.get("sort") || "date-desc";
  const search = searchParams.get("q") || "";
  const view = searchParams.get("view") || "inbox";
  const [syncing, setSyncing] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value == null || value === "") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
    setSelectedIds(new Set());
  }

  // Cache key based on filters (search is client-side so not in key)
  const cacheKey = `threads:${view}:${priority || "all"}:${category || "all"}:${accountId || "all"}`;

  const fetchThreads = useCallback(async () => {
    const params = { limit: 100, view };
    if (priority) params.priority = priority;
    if (category) params.category = category;
    if (accountId) params.accountId = accountId;
    return pulseApi.listThreads(params);
  }, [priority, category, accountId, view]);

  const {
    data: threadsData,
    loading,
    refetch: refetchThreads,
  } = useCachedFetch(cacheKey, fetchThreads);

  // Client-side search + sort applied to cached data
  const emails = useMemo(() => {
    let rows = threadsData?.threads || [];
    if (search) {
      const q = search.toLowerCase();
      rows = rows.filter(
        (t) =>
          t.subject?.toLowerCase().includes(q) ||
          t.latest_from_name?.toLowerCase().includes(q) ||
          t.latest_from_email?.toLowerCase().includes(q) ||
          t.ai_summary?.toLowerCase().includes(q) ||
          t.latest_ai_summary?.toLowerCase().includes(q)
      );
    }
    if (sort === "priority") {
      const rank = { urgent: 1, high: 2, normal: 3, low: 4, promotional: 5 };
      rows = [...rows].sort(
        (a, b) => (rank[a.ai_priority] || 3) - (rank[b.ai_priority] || 3)
      );
    } else if (sort === "date-asc") {
      rows = [...rows].sort(
        (a, b) => new Date(a.last_email_at) - new Date(b.last_email_at)
      );
    }
    return rows;
  }, [threadsData, search, sort]);

  const { data: accountsData } = useCachedFetch(
    "accounts:list",
    () => pulseApi.listAccounts()
  );
  const accounts = accountsData?.accounts || [];

  function toggleSelect(id) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function clearSelection() {
    setSelectedIds(new Set());
  }

  async function handleBulkPushToDaybook() {
    const ids = Array.from(selectedIds);
    toast.info(`Pushing ${ids.length} email${ids.length === 1 ? "" : "s"} to Daybook...`);
    let created = 0;
    for (const id of ids) {
      try {
        const r = await pulseApi.pushToDaybook(id);
        created +=
          (r.createdTasks?.length || 0) + (r.createdEvents?.length || 0);
      } catch (err) {
        console.error(err);
      }
    }
    if (created > 0) {
      toast.success(`Created ${created} task${created === 1 ? "" : "s"} in Daybook.`);
      invalidateThreads(); // refresh to show linked status
    } else {
      toast.info("Nothing new to push (already linked).");
    }
    clearSelection();
  }

  async function handleSync() {
    setSyncing(true);
    try {
      const res = await pulseApi.syncAll(15);
      const newCount = res.results.reduce(
        (acc, r) => acc + (r.newCount || 0),
        0
      );

      if (newCount > 0) {
        await pulseApi.processPending(newCount);
        toast.success(`${newCount} new email${newCount === 1 ? "" : "s"} synced.`);
        invalidateThreads(); // triggers auto-refetch
      } else {
        toast.info("You're up to date.");
      }
    } catch (err) {
      toast.error(`Sync failed: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  }

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (priority) n++;
    if (category) n++;
    if (accountId) n++;
    if (search) n++;
    return n;
  }, [priority, category, accountId, search]);

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <span className="eyebrow">All emails</span>
          <h1 className="page-header-title">Inbox</h1>
          {activeFilterCount > 0 && (
            <p className="page-header-subtitle">
              {activeFilterCount} filter{activeFilterCount === 1 ? "" : "s"} active
            </p>
          )}
        </div>
        <div className="page-header-actions">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSync}
            disabled={syncing}
          >
            <RefreshCw
              size={13}
              style={{
                animation: syncing ? "spin 1s linear infinite" : "none",
              }}
            />
            {syncing ? "Syncing..." : "Sync"}
          </Button>
        </div>
      </div>

      <InboxToolbar
        search={search}
        onSearchChange={(v) => updateParam("q", v)}
        priority={priority}
        category={category}
        sort={sort}
        view={view}
        accountId={accountId}
        accounts={accounts}
        onPriorityChange={(v) => updateParam("priority", v)}
        onCategoryChange={(v) => updateParam("category", v)}
        onSortChange={(v) => updateParam("sort", v)}
        onViewChange={(v) => updateParam("view", v === "inbox" ? null : v)}
        onAccountChange={(v) => updateParam("account", v)}
      />

      {selectedIds.size > 0 && (
        <div className="bulk-bar">
          <span className="bulk-bar-count">
            {selectedIds.size} selected
          </span>
          <div className="bulk-bar-actions">
            <button
              className="bulk-bar-btn is-accent"
              onClick={handleBulkPushToDaybook}
            >
              <ListTodo size={13} /> Push to Daybook
            </button>
            <button className="bulk-bar-btn" onClick={clearSelection}>
              <X size={13} /> Clear
            </button>
          </div>
        </div>
      )}

      <div className="inbox-count">
        {loading
          ? "Loading..."
          : `${emails.length} conversation${emails.length === 1 ? "" : "s"}`}
      </div>

      {loading ? (
        <div className="inbox-list">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="skeleton email-skeleton" />
          ))}
        </div>
      ) : emails.length === 0 ? (
        <EmptyState
          title="No conversations match"
          description="Try adjusting your filters or sync your inbox to fetch new emails."
        />
      ) : (
        <div className="inbox-list stagger">
          {emails.map((thread) => (
            <ThreadListItem
              key={thread.id}
              thread={thread}
              selected={selectedIds.has(thread.id)}
              onSelect={toggleSelect}
            />
          ))}
        </div>
      )}
    </>
  );
}