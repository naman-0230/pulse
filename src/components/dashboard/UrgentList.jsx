import EmailRow from "../shared/EmailRow";

export default function UrgentList({ emails, loading }) {
  if (loading) {
    return (
      <div className="email-list">
        <div className="skeleton email-skeleton" />
        <div className="skeleton email-skeleton" />
        <div className="skeleton email-skeleton" />
      </div>
    );
  }

  if (!emails || emails.length === 0) {
    return (
      <div className="dashboard-empty">
        Nothing urgent right now. You're clear.
      </div>
    );
  }

  return (
    <div className="email-list stagger">
      {emails.map((e) => (
        <EmailRow key={e.id} email={e} />
      ))}
    </div>
  );
}