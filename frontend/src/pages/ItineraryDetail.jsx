import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, FileText, RefreshCw, Trash2 } from "lucide-react";
import {
  deleteItinerary,
  getItinerary,
  regenerateItinerary,
  toggleItineraryShare
} from "../api/itineraryApi";
import LoadingSpinner from "../components/LoadingSpinner";
import ShareButton from "../components/ShareButton";
import { formatDate } from "../utils/formatDate";

const ItineraryDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const shareUrl = useMemo(() => {
    if (!itinerary?.shareId) return "";
    return `${window.location.origin}/share/${itinerary.shareId}`;
  }, [itinerary]);

  const load = async () => {
    const data = await getItinerary(id);
    setItinerary(data.itinerary);
  };

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [id]);

  const toggleShare = async () => {
    const data = await toggleItineraryShare(id);
    setItinerary(data.itinerary);
    toast.success(data.message);
  };

  const remove = async () => {
    if (!confirm("Delete this itinerary permanently?")) return;
    await deleteItinerary(id);
    toast.success("Itinerary deleted");
    navigate("/history");
  };

  const regenerate = async () => {
    setBusy(true);
    try {
      const data = await regenerateItinerary(id);
      setItinerary(data.itinerary);
      toast.success("Itinerary regenerated with improved details");
    } catch (error) {
      toast.error(error.response?.data?.message || "Regeneration failed");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <main className="page center-page">
        <LoadingSpinner />
      </main>
    );
  }

  const data = itinerary.itineraryData || {};
  const summary = data.bookingSummary || {};

  return (
    <main className="page detail-page">
      <Link className="back-link" to="/history">
        <ArrowLeft size={18} />
        Back to history
      </Link>

      <section className="detail-hero">
        <div>
          <span className="eyebrow">{itinerary.aiModel}</span>
          <h1>{itinerary.title}</h1>
          <p>
            {itinerary.destination} | {formatDate(itinerary.startDate)} -{" "}
            {formatDate(itinerary.endDate)}
          </p>
        </div>
        <div className="detail-actions">
          <button className="btn soft" onClick={regenerate} disabled={busy} type="button">
            <RefreshCw size={18} />
            {busy ? "Regenerating..." : "Regenerate"}
          </button>
          <button className="btn danger" onClick={remove} type="button">
            <Trash2 size={18} />
            Delete
          </button>
        </div>
      </section>

      <section className="content-panel">
        <h2>Overview</h2>
        <p>{data.overview}</p>
      </section>

      <section className="content-panel">
        <h2>Booking summary</h2>
        <div className="summary-grid">
          <SummaryItem label="Traveler" value={summary.travelerName || data.travelers} />
          <SummaryItem label="Booking reference" value={summary.bookingReference} />
          <SummaryItem label="Destination" value={summary.destination || itinerary.destination} />
          <SummaryItem label="Trip duration" value={summary.tripDuration} />
          <SummaryItem label="Source file" value={itinerary.sourceFile?.originalName} />
          <SummaryItem label="File type" value={itinerary.sourceFile?.fileType} />
        </div>
        <TagList items={summary.preferences} />
      </section>

      <section className="two-column">
        <InfoList title="Transport" items={data.transport} />
        <InfoList title="Accommodation" items={data.accommodation} />
      </section>

      <section className="content-panel">
        <h2>Day-wise plan</h2>
        <div className="timeline">
          {(data.dayWisePlan || []).map((day) => (
            <article className="timeline-item" key={`${day.day}-${day.title}`}>
              <span>Day {day.day} {day.date ? `| ${day.date}` : ""}</span>
              <h3>{day.title}</h3>
              <p><strong>Morning:</strong> {day.morning}</p>
              <p><strong>Afternoon:</strong> {day.afternoon}</p>
              <p><strong>Evening:</strong> {day.evening}</p>
              {day.estimatedCost && <p><strong>Estimated cost:</strong> {day.estimatedCost}</p>}
              <TagList items={day.tips} />
            </article>
          ))}
        </div>
      </section>

      <section className="two-column">
        <InfoList title="Packing suggestions" items={data.packingSuggestions} />
        <InfoList title="Local tips" items={data.localTips} />
      </section>

      <section className="two-column">
        <InfoList title="Important notes" items={data.notes} />
        <InfoList title="Estimated timeline" items={data.estimatedTimeline} />
      </section>

      {itinerary.sourceFile?.fileUrl && (
        <section className="content-panel file-panel">
          <div>
            <h2>Uploaded document</h2>
            <p>{itinerary.sourceFile.originalName}</p>
          </div>
          <a className="btn soft" href={itinerary.sourceFile.fileUrl} target="_blank" rel="noreferrer">
            <FileText size={18} />
            View file
          </a>
        </section>
      )}

      <section className="share-panel">
        <div>
          <h2>Share this itinerary</h2>
          <p>{itinerary.isPublic ? shareUrl : "Enable sharing to create a public link."}</p>
        </div>
        <button className="btn soft" type="button" onClick={toggleShare}>
          {itinerary.isPublic ? "Disable sharing" : "Enable sharing"}
        </button>
        {itinerary.isPublic && <ShareButton shareUrl={shareUrl} title={itinerary.title} />}
      </section>
    </main>
  );
};

const SummaryItem = ({ label, value }) => (
  <div className="summary-item">
    <span>{label}</span>
    <strong>{value || "Not detected"}</strong>
  </div>
);

const TagList = ({ items = [] }) => {
  if (!items || !items.length) return null;

  return (
    <div className="tag-list">
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </div>
  );
};

const InfoList = ({ title, items = [] }) => (
  <section className="content-panel">
    <h2>{title}</h2>
    {items.length ? (
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    ) : (
      <p>No details detected.</p>
    )}
  </section>
);

export default ItineraryDetail;