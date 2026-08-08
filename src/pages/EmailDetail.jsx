import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { api, pulseApi } from "../lib/api";
import { useToast } from "../components/shared/Toast";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import EmptyState from "../components/shared/EmptyState";
import EmailHeader from "../components/email/EmailHeader";
import EmailBody from "../components/email/EmailBody";
import EmailActions from "../components/email/EmailActions";
import AIInsightPanel from "../components/email/AIInsightPanel";
import ExtractedTasks from "../components/email/ExtractedTasks";
import ExtractedEvents from "../components/email/ExtractedEvents";
import ReplyDraftCard from "../components/email/ReplyDraftCard";
import AttachmentList from "../components/email/AttachmentList";

export default function EmailDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [email, setEmail] = useState(null);
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pushing, setPushing] = useState(false);
  const [reprocessing, setReprocessing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await pulseApi.getEmail(id);
      setEmail(res.email);
      // Attachments come as a separate query — for now we read from email if backend joins them,
      // else attempt a lightweight fetch (backend endpoint could be added later)
      setAttachments(res.email?.attachments || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load email");
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleReprocess() {
    setReprocessing(true);
    try {
      await api.post(`/pulse/process/reprocess/${id}`);
      toast.success("Re-processed successfully");
      await load();
    } catch (err) {
      toast.error(`Re-process failed: ${err.message}`);
    } finally {
      setReprocessing(false);
    }
  }

  async function handlePushToDaybook() {
    setPushing(true);
    try {
      const res = await pulseApi.pushToDaybook(id);
      const total =
        (res.createdTasks?.length || 0) + (res.createdEvents?.length || 0);
      if (total > 0) {
        toast.success(
          `Created ${total} item${total === 1 ? "" : "s"} in Daybook`
        );
      } else {
        toast.info("Nothing new to push (already linked).");
      }
      await load();
    } catch (err) {
      toast.error(`Push failed: ${err.message}`);
    } finally {
      setPushing(false);
    }
  }

  if (loading) {
    return <LoadingSpinner page size="lg" />;
  }

  if (!email) {
    return (
      <EmptyState
        title="Email not found"
        description="This email may have been deleted or does not exist."
      />
    );
  }

  return (
    <>
      <Link to="/inbox" className="email-back-link">
        <ArrowLeft size={13} /> Back to inbox
      </Link>

      <EmailActions
        email={email}
        onReprocess={handleReprocess}
        onPushToDaybook={handlePushToDaybook}
        reprocessing={reprocessing}
        pushing={pushing}
      />

      <div className="email-detail-layout">
        <div>
          <EmailHeader email={email} />
          <div style={{ height: "var(--sp-4)" }} />
          <EmailBody email={email} />
        </div>

        <div className="email-side-column">
          <AIInsightPanel email={email} />
          <ReplyDraftCard email={email} />
          <ExtractedTasks
            email={email}
            onPushAll={handlePushToDaybook}
            pushing={pushing}
          />
          <ExtractedEvents email={email} />
          <AttachmentList attachments={attachments} />
        </div>
      </div>
    </>
  );
}