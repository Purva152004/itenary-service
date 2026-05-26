import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getPublicItinerary } from "../api/itineraryApi";
import LoadingSpinner from "../components/LoadingSpinner";
import ShareButton from "../components/ShareButton";
import { formatDate } from "../utils/formatDate";

const PublicItinerary = () => {
  const { shareId } = useParams();
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublicItinerary(shareId)
      .then((data) => setItinerary(data.itinerary))
      .finally(() => setLoading(false));
  }, [shareId]);

  if (loading) {
    return (
      <main className="page center-page">
        <LoadingSpinner />
      </main>
    );
  }

  if (!itinerary) {
    return (
      <main className="page center-page">
        <h1>Itinerary unavailable</h1>
        <p>This shared link may be private or removed.</p>
      </main>
    );
  }

  const data = itinerary.itineraryData || {};
  const shareUrl = window.location.href;

  return (
    <main className="page detail-page">
      <section className="detail-hero public">
        <div>
          <span className="eyebrow">Shared by {itinerary.user?.name || "TripForge user"}</span>
          <h1>{itinerary.title}</h1>
          <p>{itinerary.destination} • {formatDate(itinerary.startDate)} - {formatDate(itinerary.endDate)}</p>
        </div>
        <ShareButton shareUrl={shareUrl} title={itinerary.title} />
      </section>

      <section className="content-panel">
        <h2>Overview</h2>
        <p>{data.overview}</p>
      </section>

      <section className="content-panel">
        <h2>Day-wise plan</h2>
        <div className="timeline">
          {(data.dayWisePlan || []).map((day) => (
            <article className="timeline-item" key={`${day.day}-${day.title}`}>
              <span>Day {day.day}</span>
              <h3>{day.title}</h3>
              <p>{day.morning}</p>
              <p>{day.afternoon}</p>
              <p>{day.evening}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};

export default PublicItinerary;