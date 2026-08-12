import { useState } from "react";
import {
  Wallet,
  Repeat,
  Plane,
  User,
  Check,
  ExternalLink,
} from "lucide-react";
import Button from "../shared/Button";

const DAYBOOK_URL = import.meta.env.VITE_DAYBOOK_URL || "http://localhost:3000";

function formatAmount(amount, currency) {
  if (!amount) return "";
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currency || "INR",
    }).format(amount);
  } catch {
    return `${currency || ""} ${amount}`;
  }
}

/**
 * Build Daybook URL with prefill params
 */
function buildDaybookUrl(open, params) {
  const url = new URL(DAYBOOK_URL);
  url.searchParams.set("open", open);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });
  return url.toString();
}

// Track which emails have been "sent to daybook" this session
const sessionSent = new Set();

function openInDaybook(open, params, emailId, onSent) {
  const url = buildDaybookUrl(open, { ...params, sourceEmailId: emailId });
  window.open(url, "_blank", "noopener");
  sessionSent.add(`${emailId}:${open}`);
  onSent?.();
}

function wasSent(emailId, open) {
  return sessionSent.has(`${emailId}:${open}`);
}

// ────────────────────────────────────────────
// Finance
// ────────────────────────────────────────────
function FinanceSuggestion({ email, finance }) {
  const [sent, setSent] = useState(
    (email.linked_finance_ids || []).length > 0 || wasSent(email.id, "expense")
  );

  function handleOpen() {
    openInDaybook("expense", {
      amount: finance.amount,
      currency: finance.currency || "INR",
      merchant: finance.merchant,
      dueDate: finance.due_date,
      note: `From email: "${email.subject}"`,
      isRefund: finance.type === "refund",
    }, email.id, () => setSent(true));
  }

  if (sent) {
    return (
      <div className="suggestion-pushed">
        <Check size={13} /> Opened in Daybook
        <button
          type="button"
          onClick={handleOpen}
          style={{
            marginLeft: 8,
            fontSize: 11,
            color: "var(--muted)",
            textDecoration: "underline",
            background: "none",
            border: "none",
            cursor: "pointer",
          }}
        >
          Open again
        </button>
      </div>
    );
  }

  return (
    <div className="suggestion-card">
      <div className="suggestion-header">
        <div className="suggestion-icon-wrap">
          <Wallet size={14} />
        </div>
        <div>
          <div className="suggestion-title">Finance detected</div>
          <div className="suggestion-detail">
            {finance.type === "bill" && "Bill / payment due"}
            {finance.type === "receipt" && "Payment receipt"}
            {finance.type === "refund" && "Refund received"}
            {finance.type === "transfer" && "Money transfer"}
          </div>
        </div>
      </div>

      <div className="suggestion-data-grid">
        {finance.merchant && (
          <div className="suggestion-data-row">
            <span className="suggestion-data-label">Merchant</span>
            <span className="suggestion-data-value">{finance.merchant}</span>
          </div>
        )}
        {finance.amount && (
          <div className="suggestion-data-row">
            <span className="suggestion-data-label">Amount</span>
            <span className="suggestion-data-value">
              {formatAmount(finance.amount, finance.currency)}
            </span>
          </div>
        )}
        {finance.due_date && (
          <div className="suggestion-data-row">
            <span className="suggestion-data-label">Due</span>
            <span className="suggestion-data-value">{finance.due_date}</span>
          </div>
        )}
        {finance.category_hint && (
          <div className="suggestion-data-row">
            <span className="suggestion-data-label">Category</span>
            <span className="suggestion-data-value">{finance.category_hint}</span>
          </div>
        )}
      </div>

      <div className="suggestion-actions">
        <Button variant="accent" size="sm" onClick={handleOpen}>
          <ExternalLink size={12} />
          Add in Daybook
        </Button>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────
// Subscription
// ────────────────────────────────────────────
function SubscriptionSuggestion({ email, subscription }) {
  const [sent, setSent] = useState(
    (email.linked_subscription_ids || []).length > 0 || wasSent(email.id, "subscription")
  );

  function handleOpen() {
    openInDaybook("subscription", {
      service: subscription.service_name,
      amount: subscription.amount,
      currency: subscription.currency || "INR",
      renewalDate: subscription.renewal_date,
      cadence: subscription.cadence || "monthly",
      note: `From email: "${email.subject}"`,
    }, email.id, () => setSent(true));
  }

  if (sent) {
    return (
      <div className="suggestion-pushed">
        <Check size={13} /> Opened in Daybook
        <button
          type="button"
          onClick={handleOpen}
          style={{
            marginLeft: 8,
            fontSize: 11,
            color: "var(--muted)",
            textDecoration: "underline",
            background: "none",
            border: "none",
            cursor: "pointer",
          }}
        >
          Open again
        </button>
      </div>
    );
  }

  return (
    <div className="suggestion-card">
      <div className="suggestion-header">
        <div className="suggestion-icon-wrap">
          <Repeat size={14} />
        </div>
        <div>
          <div className="suggestion-title">Subscription detected</div>
          <div className="suggestion-detail">{subscription.cadence || "recurring"} charge</div>
        </div>
      </div>

      <div className="suggestion-data-grid">
        {subscription.service_name && (
          <div className="suggestion-data-row">
            <span className="suggestion-data-label">Service</span>
            <span className="suggestion-data-value">{subscription.service_name}</span>
          </div>
        )}
        {subscription.amount && (
          <div className="suggestion-data-row">
            <span className="suggestion-data-label">Amount</span>
            <span className="suggestion-data-value">
              {formatAmount(subscription.amount, subscription.currency)}
            </span>
          </div>
        )}
        {subscription.renewal_date && (
          <div className="suggestion-data-row">
            <span className="suggestion-data-label">Renews</span>
            <span className="suggestion-data-value">{subscription.renewal_date}</span>
          </div>
        )}
        {subscription.cadence && (
          <div className="suggestion-data-row">
            <span className="suggestion-data-label">Cadence</span>
            <span className="suggestion-data-value">{subscription.cadence}</span>
          </div>
        )}
      </div>

      <div className="suggestion-actions">
        <Button variant="accent" size="sm" onClick={handleOpen}>
          <ExternalLink size={12} />
          Add in Daybook
        </Button>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────
// Travel
// ────────────────────────────────────────────
function TravelSuggestion({ email, travel }) {
  const [sent, setSent] = useState(
    (email.linked_trip_ids || []).length > 0 || wasSent(email.id, "trip")
  );

  function handleOpen() {
    openInDaybook("trip", {
      title: travel.from_location && travel.to_location
        ? `${travel.from_location} → ${travel.to_location}`
        : travel.provider,
      travelType: travel.type,
      provider: travel.provider,
      from: travel.from_location,
      to: travel.to_location,
      departDate: travel.depart_date,
      arriveDate: travel.arrive_date,
      ref: travel.booking_ref,
    }, email.id, () => setSent(true));
  }

  if (sent) {
    return (
      <div className="suggestion-pushed">
        <Check size={13} /> Opened in Daybook
        <button
          type="button"
          onClick={handleOpen}
          style={{
            marginLeft: 8,
            fontSize: 11,
            color: "var(--muted)",
            textDecoration: "underline",
            background: "none",
            border: "none",
            cursor: "pointer",
          }}
        >
          Open again
        </button>
      </div>
    );
  }

  return (
    <div className="suggestion-card">
      <div className="suggestion-header">
        <div className="suggestion-icon-wrap">
          <Plane size={14} />
        </div>
        <div>
          <div className="suggestion-title">Travel booking detected</div>
          <div className="suggestion-detail">
            {travel.type} {travel.provider && `· ${travel.provider}`}
          </div>
        </div>
      </div>

      <div className="suggestion-data-grid">
        {travel.from_location && (
          <div className="suggestion-data-row">
            <span className="suggestion-data-label">From</span>
            <span className="suggestion-data-value">{travel.from_location}</span>
          </div>
        )}
        {travel.to_location && (
          <div className="suggestion-data-row">
            <span className="suggestion-data-label">To</span>
            <span className="suggestion-data-value">{travel.to_location}</span>
          </div>
        )}
        {travel.depart_date && (
          <div className="suggestion-data-row">
            <span className="suggestion-data-label">Depart</span>
            <span className="suggestion-data-value">
              {travel.depart_date}
              {travel.depart_time && ` ${travel.depart_time}`}
            </span>
          </div>
        )}
        {travel.booking_ref && (
          <div className="suggestion-data-row">
            <span className="suggestion-data-label">Ref</span>
            <span className="suggestion-data-value" style={{ fontFamily: "var(--font-mono)", fontSize: 11 }}>
              {travel.booking_ref}
            </span>
          </div>
        )}
      </div>

      <div className="suggestion-actions">
        <Button variant="accent" size="sm" onClick={handleOpen}>
          <ExternalLink size={12} />
          Add in Daybook
        </Button>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────
// Person
// ────────────────────────────────────────────
function PersonSuggestion({ email }) {
  const [sent, setSent] = useState(
    (email.linked_person_ids || []).length > 0 || wasSent(email.id, "person")
  );
  // Also check if sender already exists in Daybook People (even if not explicitly linked to this email)
  const alreadyExistsInDaybook = email.sender_exists_in_daybook === true;

  if (email.is_automated) return null;
  if (sent) return null;
  if (alreadyExistsInDaybook) return null;

  function handleOpen() {
    openInDaybook("person", {
      name: email.from_name || email.from_email?.split("@")[0] || "",
      email: email.from_email || "",
    }, email.id, () => setSent(true));
  }

  return (
    <div className="suggestion-actions" style={{ marginTop: "var(--sp-2)" }}>
      <Button variant="outline" size="sm" onClick={handleOpen}>
        <User size={12} />
        Add {email.from_name || "sender"} to People
      </Button>
    </div>
  );
}

// ────────────────────────────────────────────
// Main
// ────────────────────────────────────────────
export default function DaybookSuggestions({ email, threadId }) {
  if (!email) return null;

  const extracted = email.extracted_amounts || {};
  const finance = extracted.finance;
  const subscription = extracted.subscription;
  const travel = extracted.travel;

  const hasAny = finance || subscription || travel || !email.is_automated;
  if (!hasAny) return null;

  return (
    <div>
      {finance && <FinanceSuggestion email={email} finance={finance} />}
      {subscription && <SubscriptionSuggestion email={email} subscription={subscription} />}
      {travel && <TravelSuggestion email={email} travel={travel} />}
      <PersonSuggestion email={email} />
    </div>
  );
}