const express = require("express");
const { createReview, getRoomReviews, getFeaturedReviews } = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/featured", getFeaturedReviews);
router.get("/room/:id", getRoomReviews);
router.post("/", protect, createReview);

module.exports = router;
