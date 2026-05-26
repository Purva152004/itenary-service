import toast from "react-hot-toast";
import { Copy, Share2 } from "lucide-react";

const ShareButton = ({ shareUrl, title }) => {
  const copyLink = async () => {
    await navigator.clipboard.writeText(shareUrl);
    toast.success("Share link copied");
  };

  const nativeShare = async () => {
    if (!navigator.share) {
      copyLink();
      return;
    }

    await navigator.share({
      title,
      text: "Check out this AI-generated travel itinerary.",
      url: shareUrl
    });
  };

  return (
    <div className="share-actions">
      <button className="btn soft" type="button" onClick={copyLink}>
        <Copy size={18} />
        Copy link
      </button>
      <button className="btn primary" type="button" onClick={nativeShare}>
        <Share2 size={18} />
        Share
      </button>
    </div>
  );
};

export default ShareButton;