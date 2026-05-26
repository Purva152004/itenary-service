import { useEffect, useState } from "react";
import { getItineraries } from "../api/itineraryApi";
import ItineraryCard from "../components/ItineraryCard";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";

const History = () => {
  const [itineraries, setItineraries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getItineraries()
      .then((data) => setItineraries(data.itineraries))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="page">
      <section className="section-title">
        <span className="eyebrow">History</span>
        <h1>Your saved itineraries</h1>
        <p>Every generated plan is saved here for quick access.</p>
      </section>

      {loading ? (
        <LoadingSpinner />
      ) : itineraries.length ? (
        <div className="cards-grid">
          {itineraries.map((itinerary) => (
            <ItineraryCard key={itinerary._id} itinerary={itinerary} />
          ))}
        </div>
      ) : (
        <EmptyState />
      )}
    </main>
  );
};

export default History;