import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CalendarCheck, History, UploadCloud } from "lucide-react";
import { getItineraries } from "../api/itineraryApi";
import { useAuth } from "../context/AuthContext";
import ItineraryCard from "../components/ItineraryCard";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";

const Dashboard = () => {
  const { user } = useAuth();
  const [itineraries, setItineraries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getItineraries()
      .then((data) => setItineraries(data.itineraries))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="page">
      <section className="dashboard-hero">
        <div>
          <span className="eyebrow">Dashboard</span>
          <h1>Hello, {user?.name}</h1>
          <p>Generate, review and share your AI-powered travel plans.</p>
        </div>
        <Link className="btn primary large" to="/upload">
          <UploadCloud size={19} />
          New itinerary
        </Link>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <CalendarCheck />
          <strong>{itineraries.length}</strong>
          <span>Total itineraries</span>
        </div>
        <div className="stat-card">
          <History />
          <strong>{itineraries.filter((item) => item.isPublic).length}</strong>
          <span>Shared plans</span>
        </div>
      </section>

      <section className="section-head">
        <h2>Recent itineraries</h2>
        <Link to="/history">View all</Link>
      </section>

      {loading ? (
        <LoadingSpinner />
      ) : itineraries.length ? (
        <motion.div className="cards-grid" initial="hidden" animate="show">
          {itineraries.slice(0, 3).map((itinerary) => (
            <ItineraryCard key={itinerary._id} itinerary={itinerary} />
          ))}
        </motion.div>
      ) : (
        <EmptyState />
      )}
    </main>
  );
};

export default Dashboard;