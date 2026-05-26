import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, FileSearch, Globe2, Sparkles } from "lucide-react";

const Landing = () => {
  return (
    <main className="page landing-page">
      <section className="hero-grid">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="eyebrow">
            <Sparkles size={16} />
            AI travel planning from real bookings
          </span>
          <h1>TripForge AI</h1>
          <p>
            Upload flight tickets, hotel bookings or travel confirmations and turn
            scattered documents into a clean, shareable itinerary.
          </p>
          <div className="hero-actions">
            <Link className="btn primary large" to="/register">
              Start planning <ArrowRight size={19} />
            </Link>
            <Link className="btn soft large" to="/login">
              Login
            </Link>
          </div>
        </motion.div>

        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
        >
          <img
            src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1100&q=80"
            alt="Scenic travel destination"
          />
          <div className="floating-panel top">
            <FileSearch size={20} />
            PDF and image extraction
          </div>
          <div className="floating-panel bottom">
            <Globe2 size={20} />
            Smart day-wise plans
          </div>
        </motion.div>
      </section>

      <section className="feature-row">
        {[
          ["Upload", "Drop bookings, confirmations and tickets in seconds."],
          ["Generate", "AI extracts trip details and builds a structured plan."],
          ["Share", "Create public links for friends, family or clients."]
        ].map(([title, text]) => (
          <article className="feature-tile" key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </section>
    </main>
  );
};

export default Landing;