import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Wand2 } from "lucide-react";
import FileDropzone from "../components/FileDropzone";
import LoadingSpinner from "../components/LoadingSpinner";
import { generateItinerary } from "../api/itineraryApi";

const Upload = () => {
  const [file, setFile] = useState(null);
  const [generating, setGenerating] = useState(false);
  const navigate = useNavigate();

  const submit = async () => {
    if (!file) {
      toast.error("Please select a document first");
      return;
    }

    setGenerating(true);

    try {
      const data = await generateItinerary(file);
      toast.success("Itinerary generated");
      navigate(`/itineraries/${data.itinerary._id}`);
       } catch (error) {
      if (error.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        navigate("/login");
        return;
      }

      console.error("Generate itinerary failed:", error.response?.data || error);
      toast.error(error.response?.data?.message || "Could not generate itinerary");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <main className="page upload-page">
      <section className="section-title">
        <span className="eyebrow">Upload booking</span>
        <h1>Turn travel documents into a polished itinerary</h1>
        <p>PDFs and images are scanned, understood and converted into a day-wise plan.</p>
      </section>

      <FileDropzone file={file} setFile={setFile} />

      <button className="btn primary large generate-btn" type="button" onClick={submit} disabled={generating}>
        <Wand2 size={20} />
        {generating ? "Generating itinerary..." : "Generate itinerary"}
      </button>

      {generating && <LoadingSpinner label="Extracting details and building your plan..." />}
    </main>
  );
};

export default Upload;