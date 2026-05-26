const { nanoid } = require("nanoid");
const Itinerary = require("../models/Itinerary");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const { extractTextFromFile } = require("../services/extractionService");
const { generateItineraryFromText } = require("../services/aiService");
const {
  uploadToCloudinary,
  removeLocalFile
} = require("../services/cloudinaryService");

const buildSourceFile = async (file, req) => {
  const uploadResult = await uploadToCloudinary(file.path);

  if (uploadResult) {
    return {
      originalName: file.originalname,
      fileType: file.mimetype,
      fileUrl: uploadResult.secure_url,
      publicId: uploadResult.public_id
    };
  }

  return {
    originalName: file.originalname,
    fileType: file.mimetype,
    fileUrl: `${req.protocol}://${req.get("host")}/uploads/${file.filename}`,
    publicId: ""
  };
};

const toValidDateOrNull = (value) => {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date;
};

const generateItinerary = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError("Please upload a booking document", 400);
  }

  const extractedText = await extractTextFromFile(req.file);

  if (!extractedText || extractedText.trim().length < 20) {
    throw new ApiError(
      "Could not extract enough text from this document. Please upload a clearer PDF or image.",
      422
    );
  }

  const aiResult = await generateItineraryFromText(extractedText);
  const sourceFile = await buildSourceFile(req.file, req);

  if (sourceFile.publicId) {
    removeLocalFile(req.file.path);
  }

  const itinerary = await Itinerary.create({
    user: req.user._id,
    title: aiResult.title,
    destination: aiResult.destination,
    startDate: toValidDateOrNull(aiResult.startDate),
    endDate: toValidDateOrNull(aiResult.endDate),
    extractedText,
    sourceFile,
    aiModel: aiResult.aiModel,
    itineraryData: aiResult.itineraryData,
    isPublic: false,
    shareId: nanoid(10)
  });

  res.status(201).json({
    success: true,
    message: "Itinerary generated successfully",
    itinerary
  });
});

const getItineraries = asyncHandler(async (req, res) => {
  const itineraries = await Itinerary.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .select("-extractedText");

  res.json({
    success: true,
    count: itineraries.length,
    itineraries
  });
});

const getItinerary = asyncHandler(async (req, res) => {
  const itinerary = await Itinerary.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!itinerary) {
    throw new ApiError("Itinerary not found", 404);
  }

  res.json({
    success: true,
    itinerary
  });
});

const deleteItinerary = asyncHandler(async (req, res) => {
  const itinerary = await Itinerary.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!itinerary) {
    throw new ApiError("Itinerary not found", 404);
  }

  await itinerary.deleteOne();

  res.json({
    success: true,
    message: "Itinerary deleted successfully"
  });
});

const toggleShare = asyncHandler(async (req, res) => {
  const itinerary = await Itinerary.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!itinerary) {
    throw new ApiError("Itinerary not found", 404);
  }

  itinerary.isPublic = !itinerary.isPublic;

  if (!itinerary.shareId) {
    itinerary.shareId = nanoid(10);
  }

  await itinerary.save();

  res.json({
    success: true,
    message: itinerary.isPublic
      ? "Itinerary sharing enabled"
      : "Itinerary sharing disabled",
    itinerary
  });
});

const regenerateItinerary = asyncHandler(async (req, res) => {
  const itinerary = await Itinerary.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!itinerary) {
    throw new ApiError("Itinerary not found", 404);
  }

  const aiResult = await generateItineraryFromText(itinerary.extractedText);

  itinerary.title = aiResult.title;
  itinerary.destination = aiResult.destination;
  itinerary.startDate = toValidDateOrNull(aiResult.startDate) || itinerary.startDate;
  itinerary.endDate = toValidDateOrNull(aiResult.endDate) || itinerary.endDate;
  itinerary.aiModel = aiResult.aiModel;
  itinerary.itineraryData = aiResult.itineraryData;

  await itinerary.save();

  res.json({
    success: true,
    message: "Itinerary regenerated successfully",
    itinerary
  });
});

module.exports = {
  generateItinerary,
  getItineraries,
  getItinerary,
  deleteItinerary,
  toggleShare,
  regenerateItinerary
};