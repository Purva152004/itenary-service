const express = require("express");
const {
  generateItinerary,
  getItineraries,
  getItinerary,
  deleteItinerary,
  toggleShare,
  regenerateItinerary
} = require("../controllers/itineraryController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(getItineraries);

router.post("/generate", upload.single("document"), generateItinerary);

router
  .route("/:id")
  .get(getItinerary)
  .delete(deleteItinerary);

router.patch("/:id/share", toggleShare);
router.post("/:id/regenerate", regenerateItinerary);

module.exports = router;