import { Link } from "react-router-dom";
import { PlaneTakeoff } from "lucide-react";

const EmptyState = ({
  title = "No itineraries yet",
  message = "Upload a travel booking document and let AI build your plan.",
  actionLabel = "Generate itinerary",
  actionTo = "/upload"
}) => {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <PlaneTakeoff size={32} />
      </div>
      <h3>{title}</h3>
      <p>{message}</p>
      <Link className="btn primary" to={actionTo}>
        {actionLabel}
      </Link>
    </div>
  );
};

export default EmptyState;