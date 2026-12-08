const { validationResult } = require("express-validator");
const Enquiry = require("../models/Enquiry");
const { sendEmailSafe, getOwnerEmail } = require("../utils/emailService");
const {
  ownerNewEnquiryTemplate,
  guestEnquiryAutoReplyTemplate,
} = require("../utils/emailTemplates");

const createEnquiry = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
    }

    const { name, email, phone, subject, message } = req.body;
    const enquiry = await Enquiry.create({ name, email, phone, subject, message });

    await Promise.all([
      sendEmailSafe({
        to: getOwnerEmail(),
        subject: `New Enquiry: ${subject} (${name})`,
        html: ownerNewEnquiryTemplate(enquiry),
        tag: `owner-enquiry-${enquiry._id}`,
      }),
      sendEmailSafe({
        to: email,
        subject: `We received your enquiry - Aurelia Grand Hotel`,
        html: guestEnquiryAutoReplyTemplate(enquiry),
        tag: `guest-enquiry-${enquiry._id}`,
      }),
    ]);

    res.status(201).json({
      success: true,
      message: "Enquiry submitted successfully! We have sent you a confirmation email.",
      enquiry,
    });
  } catch (err) {
    next(err);
  }
};

const getAllEnquiries = async (_req, res, next) => {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 });
    res.json({ success: true, count: enquiries.length, enquiries });
  } catch (err) {
    next(err);
  }
};

const updateEnquiryStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const enquiry = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { status: status || "replied" },
      { new: true, runValidators: true }
    );
    if (!enquiry) {
      return res.status(404).json({ success: false, message: "Enquiry not found" });
    }
    res.json({ success: true, enquiry });
  } catch (err) {
    next(err);
  }
};

module.exports = { createEnquiry, getAllEnquiries, updateEnquiryStatus };
