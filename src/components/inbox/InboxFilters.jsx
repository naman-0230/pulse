import Dropdown from "../shared/Dropdown";

const PRIORITY_FILTERS = [
  { value: "all", label: "All priorities" },
  { value: "urgent", label: "Urgent" },
  { value: "high", label: "High" },
  { value: "normal", label: "Normal" },
  { value: "low", label: "Low" },
  { value: "promotional", label: "Promotional" },
];

const CATEGORY_FILTERS = [
  { value: "all", label: "All categories" },
  { value: "work", label: "Work" },
  { value: "personal", label: "Personal" },
  { value: "finance", label: "Finance" },
  { value: "travel", label: "Travel" },
  { value: "promotional", label: "Promotional" },
  { value: "urgent", label: "Urgent" },
  { value: "social", label: "Social" },
  { value: "newsletter", label: "Newsletter" },
  { value: "security", label: "Security" },
  { value: "other", label: "Other" },
];


const VIEW_OPTIONS = [
  { value: "inbox", label: "Inbox" },
  { value: "starred", label: "Starred" },
  { value: "snoozed", label: "Snoozed" },
  { value: "archived", label: "Archived" },
  { value: "all", label: "All" },
];
const SORT_OPTIONS = [
  { value: "date-desc", label: "Newest first" },
  { value: "date-asc", label: "Oldest first" },
  { value: "priority", label: "Priority" },
];

export default function InboxFilters({
  priority,
  category,
  sort,
  view,
  onViewChange,
  onPriorityChange,
  onCategoryChange,
  onSortChange,
  accounts = [],
  accountId,
  onAccountChange,
}) {
  const accountOptions = [
    { value: "all", label: "All inboxes" },
    ...accounts.map((a) => ({ value: String(a.id), label: a.email_address })),
  ];

  return (
    <div className="inbox-filters">
      <Dropdown
        value={view || "inbox"}
        options={VIEW_OPTIONS}
        onChange={onViewChange}
      />
      <div className="filter-divider" />

      {accounts.length > 1 && (
        <>
          <Dropdown
            value={accountId || "all"}
            options={accountOptions}
            onChange={(v) => onAccountChange(v === "all" ? null : v)}
          />
          <div className="filter-divider" />
        </>
      )}

      <Dropdown
        value={priority || "all"}
        options={PRIORITY_FILTERS}
        onChange={(v) => onPriorityChange(v === "all" ? null : v)}
      />

      <Dropdown
        value={category || "all"}
        options={CATEGORY_FILTERS}
        onChange={(v) => onCategoryChange(v === "all" ? null : v)}
      />

      <div className="filter-divider" />

      <Dropdown
        label="Sort"
        value={sort || "date-desc"}
        options={SORT_OPTIONS}
        onChange={onSortChange}
        alignRight
      />
    </div>
  );
}