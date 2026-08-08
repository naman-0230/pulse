import InboxSearch from "./InboxSearch";
import InboxFilters from "./InboxFilters";

export default function InboxToolbar({
  search,
  onSearchChange,
  priority,
  category,
  sort,
  accountId,
  accounts,
  onPriorityChange,
  onCategoryChange,
  onSortChange,
  onAccountChange,
}) {
  return (
    <div className="inbox-toolbar">
      <InboxSearch value={search} onChange={onSearchChange} />
      <InboxFilters
        priority={priority}
        category={category}
        sort={sort}
        accountId={accountId}
        accounts={accounts}
        onPriorityChange={onPriorityChange}
        onCategoryChange={onCategoryChange}
        onSortChange={onSortChange}
        onAccountChange={onAccountChange}
      />
    </div>
  );
}