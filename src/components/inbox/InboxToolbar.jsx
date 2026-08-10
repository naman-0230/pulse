import InboxSearch from "./InboxSearch";
import InboxFilters from "./InboxFilters";

export default function InboxToolbar({
  search,
  onSearchChange,
  priority,
  category,
  sort,
  view,
  accountId,
  accounts,
  onPriorityChange,
  onCategoryChange,
  onSortChange,
  onViewChange,
  onAccountChange,
}) {
  return (
    <div className="inbox-toolbar">
      <InboxSearch value={search} onChange={onSearchChange} />
      <InboxFilters
        priority={priority}
        category={category}
        sort={sort}
        view={view}
        accountId={accountId}
        accounts={accounts}
        onPriorityChange={onPriorityChange}
        onCategoryChange={onCategoryChange}
        onSortChange={onSortChange}
        onViewChange={onViewChange}
        onAccountChange={onAccountChange}
      />
    </div>
  );
}