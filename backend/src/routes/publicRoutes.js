const express = require("express");
const { getPublicItinerary } = require("../controllers/publicController");

const router = express.Router();

router.get("/itineraries/:shareId", getPublicItinerary);

module.exports = router;