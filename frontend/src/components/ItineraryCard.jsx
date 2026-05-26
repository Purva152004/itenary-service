import { Link } from "react-router-dom";
import { CalendarDays, ExternalLink, MapPin, Share2 } from "lucide-react";
import { formatDate } from "../utils/formatDate";

const ItineraryCard = ({ itinerary }) => {
  return (
    <article className="itinerary-card">
      <div className="card-topline">
        <span className="status-dot" />
        <span>{itinerary.isPublic ? "Public share enabled" : "Private plan"}</span>
      </div>

      <h3>{itinerary.title}</h3>

      <div className="meta-list">
        <span>
          <MapPin size={16} />
          {itinerary.destination}
        </span>
        <span>
          <CalendarDays size={16} />
          {formatDate(itinerary.startDate)} - {formatDate(itinerary.endDate)}
        </span>
        {itinerary.isPublic && (
          <span>
            <Share2 size={16} />
            Shareable
          </span>
        )}
      </div>

      <p>{itinerary.itineraryData?.overview}</p>

      <Link className="card-link" to={`/itineraries/${itinerary._id}`}>
        View itinerary <ExternalLink size={16} />
      </Link>
    </article>
  );
};

export default ItineraryCard;