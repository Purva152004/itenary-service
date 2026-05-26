const mongoose = require("mongoose");

const dayPlanSchema = new mongoose.Schema(
  {
    day: Number,
    date: String,
    title: String,
    morning: String,
    afternoon: String,
    evening: String,
    estimatedCost: String,
    tips: [String]
  },
  { _id: false }
);

const itinerarySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    destination: {
      type: String,
      required: true,
      trim: true
    },
    startDate: {
      type: Date,
      default: null
    },
    endDate: {
      type: Date,
      default: null
    },
    extractedText: {
      type: String,
      required: true
    },
    sourceFile: {
      originalName: String,
      fileType: String,
      fileUrl: String,
      publicId: String
    },
    aiModel: {
      type: String,
      default: "fallback-generator"
    },
    itineraryData: {
      overview: String,
      travelers: String,
      bookingSummary: {
        travelerName: String,
        bookingReference: String,
        destination: String,
        tripDuration: String,
        preferences: [String]
      },
      transport: [String],
      accommodation: [String],
      dayWisePlan: [dayPlanSchema],
      notes: [String],
      packingSuggestions: [String],
      localTips: [String],
      estimatedTimeline: [String]
    },
    isPublic: {
      type: Boolean,
      default: false
    },
    shareId: {
      type: String,
      unique: true,
      sparse: true,
      index: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Itinerary", itinerarySchema);