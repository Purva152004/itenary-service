const Itinerary = require("../models/Itinerary");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");

const getPublicItinerary = asyncHandler(async (req, res) => {
  const itinerary = await Itinerary.findOne({
    shareId: req.params.shareId,
    isPublic: true
  })
    .select("-extractedText")
    .populate("user", "name avatar");

  if (!itinerary) {
    throw new ApiError("Public itinerary not found or sharing is disabled", 404);
  }

  res.json({
    success: true,
    itinerary
  });
});

module.exports = {
  getPublicItinerary
};