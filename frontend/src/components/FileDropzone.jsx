import { useRef, useState } from "react";
import { FileText, ImagePlus, UploadCloud, X } from "lucide-react";
import clsx from "clsx";

const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

const FileDropzone = ({ file, setFile }) => {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const pickFile = (selectedFile) => {
    if (!selectedFile) return;

    if (!allowedTypes.includes(selectedFile.type)) {
      alert("Please upload PDF, JPG, PNG or WEBP files only.");
      return;
    }

    setFile(selectedFile);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    pickFile(event.dataTransfer.files[0]);
  };

  return (
    <div
      className={clsx("dropzone", dragging && "dragging", file && "has-file")}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,.webp"
        hidden
        onChange={(event) => pickFile(event.target.files[0])}
      />

      {file ? (
        <div className="selected-file">
          <div className="file-icon">
            {file.type === "application/pdf" ? (
              <FileText size={34} />
            ) : (
              <ImagePlus size={34} />
            )}
          </div>
          <div>
            <h3>{file.name}</h3>
            <p>{(file.size / 1024 / 1024).toFixed(2)} MB selected</p>
          </div>
          <button
            className="icon-btn"
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setFile(null);
            }}
            aria-label="Remove file"
          >
            <X size={20} />
          </button>
        </div>
      ) : (
        <>
          <div className="upload-orb">
            <UploadCloud size={42} />
          </div>
          <h2>Drop your booking document here</h2>
          <p>Upload flight tickets, hotel bookings, train tickets or travel confirmations.</p>
          <span>PDF, JPG, PNG, WEBP up to 10MB</span>
        </>
      )}
    </div>
  );
};

export default FileDropzone;