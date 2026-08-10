import { useState } from "react";
import {
  Wallet,
  Repeat,
  Plane,
  User,
  Check,
  Send,
} from "lucide-react";
import Button from "../shared/Button";
import { useToast } from "../shared/Toast";
import { pulseApi } from "../../lib/api";
import { invalidateEmail, invalidateThread } from "../../lib/cache";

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

function FinanceSuggestion({ email, finance, threadId, onPushed }) {
  const toast = useToast();
  const [pushing, setPushing] = useState(false);
  const alreadyPushed = (email.linked_finance_ids || []).length > 0;

  async function handlePush() {
    setPushing(true);
    try {
      const result = await pulseApi.pushFinance(email.id);
      toast.success(`Added "${result.title}" to Finance`);
      invalidateEmail(email.id);
      if (threadId) invalidateThread(threadId);
      onPushed?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPushing(false);
    }
  }

  if (alreadyPushed) {
    return (
      <div className="suggestion-pushed">
        <Check size={13} /> Added to Finance in Daybook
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
        <Button variant="accent" size="sm" onClick={handlePush} disabled={pushing}>
          <Send size={12} />
          {pushing ? "Adding..." : "Add to Daybook"}
        </Button>
      </div>
    </div>
  );
}

function SubscriptionSuggestion({ email, subscription, threadId }) {
  const toast = useToast();
  const [pushing, setPushing] = useState(false);
  const alreadyPushed = (email.linked_subscription_ids || []).length > 0;

  async function handlePush() {
    setPushing(true);
    try {
      const result = await pulseApi.pushSubscription(email.id);
      toast.success(`Added "${result.title}" subscription`);
      invalidateEmail(email.id);
      if (threadId) invalidateThread(threadId);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPushing(false);
    }
  }

  if (alreadyPushed) {
    return (
      <div className="suggestion-pushed">
        <Check size={13} /> Added as subscription in Daybook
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
        <Button variant="accent" size="sm" onClick={handlePush} disabled={pushing}>
          <Send size={12} />
          {pushing ? "Adding..." : "Add to Daybook"}
        </Button>
      </div>
    </div>
  );
}

function TravelSuggestion({ email, travel, threadId }) {
  const toast = useToast();
  const [pushing, setPushing] = useState(false);
  const alreadyPushed = (email.linked_trip_ids || []).length > 0;

  async function handlePush() {
    setPushing(true);
    try {
      const result = await pulseApi.pushTravel(email.id);
      toast.success(`Added trip "${result.title}"`);
      invalidateEmail(email.id);
      if (threadId) invalidateThread(threadId);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPushing(false);
    }
  }

  if (alreadyPushed) {
    return (
      <div className="suggestion-pushed">
        <Check size={13} /> Added to Travel in Daybook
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
        <Button variant="accent" size="sm" onClick={handlePush} disabled={pushing}>
          <Send size={12} />
          {pushing ? "Adding..." : "Add to Daybook"}
        </Button>
      </div>
    </div>
  );
}

function PersonSuggestion({ email, threadId }) {
  const toast = useToast();
  const [pushing, setPushing] = useState(false);
  const alreadyPushed = (email.linked_person_ids || []).length > 0;

  async function handlePush() {
    setPushing(true);
    try {
      const result = await pulseApi.pushPerson(email.id);
      toast.success(`Added ${result.name} to People`);
      invalidateEmail(email.id);
      if (threadId) invalidateThread(threadId);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPushing(false);
    }
  }

  if (alreadyPushed) return null; // silent

  // Only show for non-automated senders
  if (email.is_automated) return null;

  return (
    <div className="suggestion-actions" style={{ marginTop: "var(--sp-2)" }}>
      <Button variant="outline" size="sm" onClick={handlePush} disabled={pushing}>
        <User size={12} />
        {pushing ? "Adding..." : `Add ${email.from_name || "sender"} to People`}
      </Button>
    </div>
  );
}

/**
 * Main component: renders all applicable suggestions for an email
 */
export default function DaybookSuggestions({ email, threadId }) {
  if (!email) return null;

  const extracted = email.extracted_amounts || {};
  const finance = extracted.finance;
  const subscription = extracted.subscription;
  const travel = extracted.travel;

  const hasAny =
    finance ||
    subscription ||
    travel ||
    (!email.is_automated && !email.linked_person_ids?.length);

  if (!hasAny) return null;

  return (
    <div>
      {finance && (
        <FinanceSuggestion
          email={email}
          finance={finance}
          threadId={threadId}
        />
      )}
      {subscription && (
        <SubscriptionSuggestion
          email={email}
          subscription={subscription}
          threadId={threadId}
        />
      )}
      {travel && (
        <TravelSuggestion
          email={email}
          travel={travel}
          threadId={threadId}
        />
      )}
      <PersonSuggestion email={email} threadId={threadId} />
    </div>
  );
}