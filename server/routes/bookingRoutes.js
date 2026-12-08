const express = require("express");
const { body } = require("express-validator");
const {
  createBooking,
  getMyBookings,
  cancelBooking,
  getAllBookings,
  updateBookingStatus,
  createRazorpayOrder,
  verifyRazorpayPayment,
} = require("../controllers/bookingController");
const { protect, optionalAuth, adminOnly } = require("../middleware/authMiddleware");
const { bookingEnquiryLimiter } = require("../middleware/rateLimiters");

const router = express.Router();

router.post(
  "/",
  bookingEnquiryLimiter,
  optionalAuth,
  [
    body("roomId").notEmpty().withMessage("Room selection is required"),
    body("guestName").trim().notEmpty().withMessage("Guest name is required"),
    body("guestEmail").isEmail().withMessage("Valid guest email is required").normalizeEmail(),
    body("guestPhone").trim().matches(/^\d{10}$/).withMessage("Valid 10-digit phone number is required"),
    body("guestAddress").trim().notEmpty().withMessage("Guest address is required"),
    body("checkIn").notEmpty().withMessage("Check-in date is required"),
    body("checkOut").notEmpty().withMessage("Check-out date is required"),
    body("guests").isInt({ min: 1 }).withMessage("At least 1 guest is required"),
  ],
  createBooking
);

router.get("/my", protect, getMyBookings);
router.put("/:id/cancel", protect, cancelBooking);

router.post("/:id/razorpay-order", optionalAuth, createRazorpayOrder);
router.post("/:id/razorpay-verify", optionalAuth, verifyRazorpayPayment);

router.get("/", protect, adminOnly, getAllBookings);
router.put("/:id/status", protect, adminOnly, updateBookingStatus);

module.exports = router;
