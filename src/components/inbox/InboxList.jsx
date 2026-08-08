import EmailListItem from "./EmailListItem";
import LoadingSpinner from "../shared/LoadingSpinner";
import EmptyState from "../shared/EmptyState";
import Button from "../shared/Button";
import { Inbox as InboxIcon } from "lucide-react";

export default function InboxList({
  emails,
  loading,
  loadingMore,
  hasMore,
  onLoadMore,
  selectedIds,
  onSelect,
}) {
  if (loading) {
    return (
      <div className="inbox-list">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="skeleton email-skeleton" />
        ))}
      </div>
    );
  }

  if (!emails || emails.length === 0) {
    return (
      <EmptyState
        icon={InboxIcon}
        title="No emails match"
        description="Try adjusting your filters or sync your inbox to fetch new emails."
      />
    );
  }

  return (
    <>
      <div className="inbox-list stagger">
        {emails.map((email) => (
          <EmailListItem
            key={email.id}
            email={email}
            selected={selectedIds.has(email.id)}
            onSelect={onSelect}
          />
        ))}
      </div>

      {hasMore && (
        <div className="load-more-row">
          <Button
            variant="outline"
            onClick={onLoadMore}
            disabled={loadingMore}
          >
            {loadingMore ? (
              <>
                <LoadingSpinner /> Loading...
              </>
            ) : (
              "Load more"
            )}
          </Button>
        </div>
      )}
    </>
  );
}