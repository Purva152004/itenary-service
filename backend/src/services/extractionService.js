const fs = require("fs");
const pdfParse = require("pdf-parse");
const { createWorker } = require("tesseract.js");
const ApiError = require("../utils/apiError");

const cleanText = (text) => {
  return String(text || "")
    .replace(/\s+/g, " ")
    .trim();
};

const buildFallbackText = (file, reason) => {
  return cleanText(`
    Travel booking document uploaded.
    File name: ${file.originalname}.
    File type: ${file.mimetype}.
    Extraction note: ${reason}.
    Generate a helpful travel itinerary using available document metadata.
  `);
};

const extractTextFromPdf = async (filePath) => {
  const buffer = fs.readFileSync(filePath);
  const data = await pdfParse(buffer);
  return cleanText(data.text);
};

const extractTextFromImage = async (filePath) => {
  const worker = await createWorker("eng");

  try {
    const result = await worker.recognize(filePath);
    return cleanText(result.data.text);
  } finally {
    await worker.terminate();
  }
};

const extractTextFromFile = async (file) => {
  if (!file || !file.path || !fs.existsSync(file.path)) {
    throw new ApiError("Uploaded file was not saved correctly", 400);
  }

  try {
    let extractedText = "";

    if (file.mimetype === "application/pdf") {
      extractedText = await extractTextFromPdf(file.path);
    } else if (file.mimetype.startsWith("image/")) {
      extractedText = await extractTextFromImage(file.path);
    } else {
      throw new ApiError("Unsupported file type", 400);
    }

    if (extractedText.length >= 20) {
      return extractedText;
    }

    return buildFallbackText(
      file,
      "The document was readable, but very little text could be extracted."
    );
  } catch (error) {
    if (error.statusCode) {
      throw error;
    }

    console.error(`Document extraction failed: ${error.message}`);

    return buildFallbackText(
      file,
      "Automatic text extraction failed, possibly because the PDF is scanned, encrypted, image-heavy, or has unsupported formatting."
    );
  }
};

module.exports = {
  extractTextFromFile
};