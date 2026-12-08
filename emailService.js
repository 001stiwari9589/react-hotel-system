const fs = require("fs");
const path = require("path");
const nodemailer = require("nodemailer");
const {
  generateBookingEmailHtml,
  generateCancellationEmailHtml,
  generateContactEmailHtml,
} = require("./emailTemplate");

const DEFAULT_ADMIN_EMAIL = "001stiwari9589@gmail.com";
const EMAILS_DIR = path.join(__dirname, "emails");

if (!fs.existsSync(EMAILS_DIR)) {
  try {
    fs.mkdirSync(EMAILS_DIR, { recursive: true });
  } catch (err) {
    console.error("[EMAIL] Could not create emails directory:", err.message);
  }
}

function getAdminEmail() {
  return process.env.ADMIN_EMAIL || process.env.NOTIFICATION_EMAIL || DEFAULT_ADMIN_EMAIL;
}

/**
 * Creates a Gmail SMTP transporter using EMAIL_USER & EMAIL_PASS from .env.
 * Returns null if credentials are missing (never silently fakes delivery).
 */
function createGmailTransporter() {
  const user = (process.env.EMAIL_USER || "").trim();
  const pass = (process.env.EMAIL_PASS || "").replace(/\s+/g, "").trim();

  if (!user || !pass) {
    console.warn(
      "[EMAIL WARNING] EMAIL_USER or EMAIL_PASS is missing in .env. Live Gmail SMTP is disabled; emails will NOT be sent."
    );
    return null;
  }

  return {
    transporter: nodemailer.createTransport({
      service: "gmail",
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user, pass },
    }),
    from: `Smart Hotel & Suites <${user}>`,
  };
}

function saveLocalPreview(filename, html) {
  try {
    const filePath = path.join(EMAILS_DIR, filename);
    fs.writeFileSync(filePath, html, "utf8");
    return filePath;
  } catch (err) {
    console.error("[EMAIL] Failed to write local preview:", err.message);
    return null;
  }
}

/**
 * Send both Admin notification and Customer confirmation emails for a booking.
 */
async function sendBookingNotification(booking) {
  const adminEmail = getAdminEmail();
  const adminHtml = generateBookingEmailHtml(booking, { isOwner: true, targetEmail: adminEmail });
  const customerHtml = generateBookingEmailHtml(booking, { isOwner: false, targetEmail: booking.email });

  const safeId = (booking.id || "latest").replace(/[^a-zA-Z0-9_-]/g, "");
  saveLocalPreview(`booking_${safeId}.html`, adminHtml);
  const localPreview = saveLocalPreview("latest_booking.html", adminHtml);

  const smtp = createGmailTransporter();
  if (!smtp) {
    return {
      success: false,
      emailSent: false,
      adminEmailSent: false,
      customerEmailSent: false,
      error: "Gmail SMTP credentials (EMAIL_USER / EMAIL_PASS) are not configured in .env",
      localPreview,
    };
  }

  let adminEmailSent = false;
  let customerEmailSent = false;
  const errors = [];

  // (a) Send to Admin
  try {
    await smtp.transporter.sendMail({
      from: smtp.from,
      to: adminEmail,
      replyTo: booking.email || adminEmail,
      subject: `New Booking Received: ${booking.roomType} [${booking.id}] - ${booking.name}`,
      html: adminHtml,
    });
    adminEmailSent = true;
    console.log(`[EMAIL] Admin notification sent to ${adminEmail} for ${booking.id}`);
  } catch (err) {
    console.error(`[EMAIL ERROR] Failed to send admin email to ${adminEmail}:`, err.message);
    errors.push(`Admin email failed: ${err.message}`);
  }

  // (b) Send to Customer
  if (booking.email) {
    try {
      await smtp.transporter.sendMail({
        from: smtp.from,
        to: booking.email,
        subject: `Booking Confirmed: ${booking.roomType} [${booking.id}] | Smart Hotel & Suites`,
        html: customerHtml,
      });
      customerEmailSent = true;
      console.log(`[EMAIL] Customer confirmation sent to ${booking.email} for ${booking.id}`);
    } catch (err) {
      console.error(`[EMAIL ERROR] Failed to send customer email to ${booking.email}:`, err.message);
      errors.push(`Customer email failed: ${err.message}`);
    }
  }

  const emailSent = adminEmailSent && customerEmailSent;
  return {
    success: emailSent,
    emailSent,
    adminEmailSent,
    customerEmailSent,
    recipient: adminEmail,
    customerEmail: booking.email,
    error: errors.length > 0 ? errors.join("; ") : null,
    localPreview,
  };
}

/**
 * Send cancellation emails to both Admin and Customer.
 */
async function sendCancellationNotification(booking) {
  const adminEmail = getAdminEmail();
  const smtp = createGmailTransporter();
  if (!smtp) {
    return {
      success: false,
      emailSent: false,
      error: "Gmail SMTP credentials are not configured in .env",
    };
  }

  let adminEmailSent = false;
  let customerEmailSent = false;
  const errors = [];

  try {
    await smtp.transporter.sendMail({
      from: smtp.from,
      to: adminEmail,
      subject: `Booking Cancelled: ${booking.roomType} [${booking.id}] - ${booking.name}`,
      html: generateCancellationEmailHtml(booking, { isOwner: true, targetEmail: adminEmail }),
    });
    adminEmailSent = true;
  } catch (err) {
    console.error("[EMAIL ERROR] Admin cancellation email failed:", err.message);
    errors.push(err.message);
  }

  if (booking.email) {
    try {
      await smtp.transporter.sendMail({
        from: smtp.from,
        to: booking.email,
        subject: `Booking Cancelled [${booking.id}] | Smart Hotel & Suites`,
        html: generateCancellationEmailHtml(booking, { isOwner: false, targetEmail: booking.email }),
      });
      customerEmailSent = true;
    } catch (err) {
      console.error("[EMAIL ERROR] Customer cancellation email failed:", err.message);
      errors.push(err.message);
    }
  }

  return {
    success: adminEmailSent || customerEmailSent,
    emailSent: adminEmailSent && customerEmailSent,
    adminEmailSent,
    customerEmailSent,
    error: errors.length > 0 ? errors.join("; ") : null,
  };
}

/**
 * Send Contact form message to Admin.
 */
async function sendContactNotification(contactData) {
  const adminEmail = getAdminEmail();
  const smtp = createGmailTransporter();
  if (!smtp) {
    return {
      success: false,
      emailSent: false,
      error: "Gmail SMTP credentials are not configured in .env",
    };
  }

  try {
    await smtp.transporter.sendMail({
      from: smtp.from,
      to: adminEmail,
      replyTo: contactData.email || adminEmail,
      subject: `Contact Enquiry: ${contactData.subject || "General"} - ${contactData.name}`,
      html: generateContactEmailHtml(contactData, { targetEmail: adminEmail }),
    });
    console.log(`[EMAIL] Contact enquiry sent to ${adminEmail} from ${contactData.email}`);
    return { success: true, emailSent: true };
  } catch (err) {
    console.error("[EMAIL ERROR] Contact email failed:", err.message);
    return { success: false, emailSent: false, error: err.message };
  }
}

function getLatestEmailHtml() {
  const latestPath = path.join(EMAILS_DIR, "latest_booking.html");
  if (fs.existsSync(latestPath)) {
    return fs.readFileSync(latestPath, "utf8");
  }
  return null;
}

module.exports = {
  getAdminEmail,
  sendBookingNotification,
  sendCancellationNotification,
  sendContactNotification,
  getLatestEmailHtml,
};
