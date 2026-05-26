import { Loader2 } from "lucide-react";

const LoadingSpinner = ({ label = "Loading..." }) => {
  return (
    <div className="loading-state">
      <Loader2 className="spin" size={34} />
      <p>{label}</p>
    </div>
  );
};

export default LoadingSpinner;