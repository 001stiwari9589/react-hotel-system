const crypto = require("crypto");
const { validationResult } = require("express-validator");
const Booking = require("../models/Booking");
const Room = require("../models/Room");
const { sendEmailSafe, getOwnerEmail } = require("../utils/emailService");
const {
  ownerNewBookingTemplate,
  guestBookingConfirmationTemplate,
  bookingStatusUpdateTemplate,
} = require("../utils/emailTemplates");

const generateBookingId = async () => {
  const year = new Date().getFullYear();
  const count = await Booking.countDocuments();
  let seq = count + 1;
  while (true) {
    const candidate = `HTL-${year}-${String(seq).padStart(4, "0")}`;
    const exists = await Booking.exists({ bookingId: candidate });
    if (!exists) return candidate;
    seq += 1;
  }
};

const createBooking = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
    }

    const {
      roomId,
      guestName,
      guestEmail,
      guestPhone,
      guestAddress,
      checkIn,
      checkOut,
      guests,
      specialRequests = "",
    } = req.body;

    const room = await Room.findById(roomId);
    if (!room || !room.isAvailable) {
      return res.status(404).json({ success: false, message: "Selected room is not available" });
    }

    const start = new Date(checkIn);
    const end = new Date(checkOut);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({ success: false, message: "Check-out date must be after check-in date" });
    }

    if (Number(guests) > room.capacity) {
      return res.status(400).json({
        success: false,
        message: `This room accommodates at most ${room.capacity} guests`,
      });
    }

    // Prevent double-booking: count overlapping active bookings
    const overlapping = await Booking.countDocuments({
      room: room._id,
      status: { $ne: "cancelled" },
      checkIn: { $lt: end },
      checkOut: { $gt: start },
    });

    if (overlapping >= room.totalRooms) {
      return res.status(409).json({
        success: false,
        message: "Sorry, all rooms of this category are booked for the selected dates",
      });
    }

    const msPerDay = 1000 * 60 * 60 * 24;
    const nights = Math.max(1, Math.ceil((end - start) / msPerDay));
    const subtotal = Math.round(nights * room.pricePerNight);
    const gst = Math.round(subtotal * 0.12);
    const total = subtotal + gst;

    const bookingId = await generateBookingId();

    const booking = await Booking.create({
      bookingId,
      user: req.user ? req.user._id : null,
      room: room._id,
      guestName,
      guestEmail,
      guestPhone,
      guestAddress,
      checkIn: start,
      checkOut: end,
      nights,
      guests: Number(guests),
      specialRequests,
      priceBreakdown: { subtotal, gst, total },
      status: "confirmed",
      paymentStatus: "unpaid",
    });

    const populated = await Booking.findById(booking._id).populate("room");

    // Dispatch emails without blocking or crashing on failure
    const ownerEmail = getOwnerEmail();
    await Promise.all([
      sendEmailSafe({
        to: ownerEmail,
        subject: `New Booking ${booking.bookingId} - ${room.name} (${guestName})`,
        html: ownerNewBookingTemplate(booking, room),
        tag: `owner-booking-${booking.bookingId}`,
      }),
      sendEmailSafe({
        to: guestEmail,
        subject: `Booking Confirmed: ${booking.bookingId} - Aurelia Grand Hotel`,
        html: guestBookingConfirmationTemplate(booking, room),
        tag: `guest-booking-${booking.bookingId}`,
      }),
    ]);

    res.status(201).json({ success: true, booking: populated });
  } catch (err) {
    next(err);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({
      $or: [{ user: req.user._id }, { guestEmail: req.user.email }],
    })
      .populate("room")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    next(err);
  }
};

const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate("room");
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    const isOwner =
      (booking.user && String(booking.user) === String(req.user._id)) ||
      booking.guestEmail === req.user.email ||
      req.user.role === "admin";

    if (!isOwner) {
      return res.status(403).json({ success: false, message: "Not authorized to cancel this booking" });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({ success: false, message: "Booking is already cancelled" });
    }

    booking.status = "cancelled";
    await booking.save();

    await Promise.all([
      sendEmailSafe({
        to: getOwnerEmail(),
        subject: `Booking Cancelled: ${booking.bookingId}`,
        html: bookingStatusUpdateTemplate(booking, booking.room, "owner"),
        tag: `owner-cancel-${booking.bookingId}`,
      }),
      sendEmailSafe({
        to: booking.guestEmail,
        subject: `Booking Cancelled: ${booking.bookingId} - Aurelia Grand Hotel`,
        html: bookingStatusUpdateTemplate(booking, booking.room, "guest"),
        tag: `guest-cancel-${booking.bookingId}`,
      }),
    ]);

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

const getAllBookings = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const query = {};
    if (status && status !== "all") {
      query.status = status;
    }
    if (search) {
      query.$or = [
        { bookingId: { $regex: search, $options: "i" } },
        { guestName: { $regex: search, $options: "i" } },
        { guestEmail: { $regex: search, $options: "i" } },
        { guestPhone: { $regex: search, $options: "i" } },
      ];
    }

    const bookings = await Booking.find(query).populate("room").sort({ createdAt: -1 });
    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    next(err);
  }
};

const updateBookingStatus = async (req, res, next) => {
  try {
    const { status, paymentStatus } = req.body;
    const booking = await Booking.findById(req.params.id).populate("room");
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (status) booking.status = status;
    if (paymentStatus) booking.paymentStatus = paymentStatus;
    await booking.save();

    await Promise.all([
      sendEmailSafe({
        to: getOwnerEmail(),
        subject: `Booking Updated (${booking.status.toUpperCase()}): ${booking.bookingId}`,
        html: bookingStatusUpdateTemplate(booking, booking.room, "owner"),
        tag: `owner-status-${booking.bookingId}`,
      }),
      sendEmailSafe({
        to: booking.guestEmail,
        subject: `Booking Status Update: ${booking.bookingId} - Aurelia Grand Hotel`,
        html: bookingStatusUpdateTemplate(booking, booking.room, "guest"),
        tag: `guest-status-${booking.bookingId}`,
      }),
    ]);

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

// Optional Bonus: Razorpay Test Mode Order & Verification
const createRazorpayOrder = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      // Simulated Test Mode order when Razorpay keys are not configured
      const mockOrderId = `order_test_${Date.now()}`;
      booking.razorpayOrderId = mockOrderId;
      await booking.save();
      return res.json({
        success: true,
        mode: "simulated-test",
        order: {
          id: mockOrderId,
          amount: booking.priceBreakdown.total * 100,
          currency: "INR",
        },
        keyId: "rzp_test_demo",
      });
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: booking.priceBreakdown.total * 100,
        currency: "INR",
        receipt: booking.bookingId,
      }),
    });
    const order = await response.json();
    if (!response.ok) {
      return res.status(400).json({ success: false, message: order.error?.description || "Razorpay order failed" });
    }

    booking.razorpayOrderId = order.id;
    await booking.save();
    res.json({ success: true, mode: "razorpay-test", order, keyId });
  } catch (err) {
    next(err);
  }
};

const verifyRazorpayPayment = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate("room");
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, simulated } = req.body;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!simulated && keySecret && razorpay_signature) {
      const expected = crypto
        .createHmac("sha256", keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");
      if (expected !== razorpay_signature) {
        return res.status(400).json({ success: false, message: "Invalid payment signature" });
      }
    }

    booking.paymentStatus = "paid";
    booking.razorpayPaymentId = razorpay_payment_id || `pay_test_${Date.now()}`;
    await booking.save();

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  cancelBooking,
  getAllBookings,
  updateBookingStatus,
  createRazorpayOrder,
  verifyRazorpayPayment,
};
