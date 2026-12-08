const express = require("express");
const { body } = require("express-validator");
const { createEnquiry, getAllEnquiries, updateEnquiryStatus } = require("../controllers/enquiryController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { bookingEnquiryLimiter } = require("../middleware/rateLimiters");

const router = express.Router();

router.post(
  "/",
  bookingEnquiryLimiter,
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
    body("phone").trim().notEmpty().withMessage("Phone number is required"),
    body("subject").trim().notEmpty().withMessage("Subject is required"),
    body("message").trim().notEmpty().withMessage("Message is required"),
  ],
  createEnquiry
);

router.get("/", protect, adminOnly, getAllEnquiries);
router.put("/:id/status", protect, adminOnly, updateEnquiryStatus);

module.exports = router;
