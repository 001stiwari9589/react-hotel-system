import nodemailer from "nodemailer";
import { buildInvoicePdfBuffer } from "./invoicePdf.js";
import { signBookingAction } from "./token.js";

const OWNER_EMAIL = process.env.OWNER_EMAIL || "001stiwari9589@gmail.com";
const SITE_URL = (process.env.SITE_URL || "https://react-hotel-system-five.vercel.app").replace(/\/+$/, "");

function getTransporter() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (!user || !pass) return null;

  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
  });
}

function wrapHtml({ badge, badgeBg = "#eab308", badgeText = "#0b132b", title, subtitle, bodyHtml }) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="color-scheme" content="light dark" />
      <meta name="supported-color-schemes" content="light dark" />
    </head>
    <body style="margin:0;padding:16px;background-color:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #cbd5e1;box-shadow:0 10px 25px rgba(11,19,43,0.08);">
        <tr>
          <td style="background-color:#0b132b;padding:24px 24px 20px;border-bottom:4px solid #c9a227;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
              <tr>
                <td>
                  <div style="font-family:Georgia,serif;font-size:22px;font-weight:700;color:#ffffff;letter-spacing:0.4px;">
                    Smart<span style="color:#eab308;">Hotel</span>
                  </div>
                  <div style="font-size:10px;letter-spacing:3px;color:#cbd5e1;margin-top:2px;">
                    GRAND SUITES • JABALPUR
                  </div>
                </td>
                <td align="right" valign="middle">
                  <span style="display:inline-block;padding:6px 12px;border-radius:999px;background-color:${badgeBg};color:${badgeText};font-size:11px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;">
                    ${badge}
                  </span>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <tr>
          <td style="padding:24px;">
            <h2 style="margin:0 0 6px;font-family:Georgia,serif;font-size:20px;color:#0b132b;">${title}</h2>
            ${subtitle ? `<p style="margin:0 0 18px;font-size:13px;color:#475569;line-height:1.5;">${subtitle}</p>` : ""}
            ${bodyHtml}
          </td>
        </tr>

        <tr>
          <td style="background-color:#0b132b;padding:16px 24px;text-align:center;color:#cbd5e1;font-size:12px;">
            <div style="color:#eab308;font-weight:700;margin-bottom:4px;">SmartHotel Grand Suites</div>
            <div>Damoh Naka, Jabalpur, Madhya Pradesh, India</div>
            <div style="margin-top:4px;">
              <a href="tel:9589018011" style="color:#ffffff;text-decoration:none;">+91 95890 18011</a>
              &nbsp;•&nbsp;
              <a href="mailto:${OWNER_EMAIL}" style="color:#eab308;text-decoration:none;">${OWNER_EMAIL}</a>
            </div>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

function bookingSummaryBlock(booking, isOwner) {
  const invoiceUrl = `${SITE_URL}/bill/${encodeURIComponent(booking.code)}?phone=${encodeURIComponent(booking.phone)}`;
  const rows = [
    ["Guest Name", booking.name],
    ["Mobile", booking.phone],
    ["Email", booking.email],
    ["Room Category", booking.roomName],
    ["Check-In Date", booking.checkIn],
    ["Check-Out Date", booking.checkOut],
    ["Stay Summary", `${booking.guests} Guest(s) • ${booking.nights} Night(s)`],
  ];

  const rowsHtml = rows
    .map(
      ([label, val]) => `
      <tr>
        <td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:13px;width:42%;">${label}</td>
        <td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:13px;font-weight:600;">${val}</td>
      </tr>`
    )
    .join("");

  const ownerActions = isOwner
    ? (() => {
        const confirmToken = signBookingAction(booking.code, "confirm");
        const rejectToken = signBookingAction(booking.code, "reject");
        const confirmUrl = `${SITE_URL}/api/booking-action?code=${encodeURIComponent(booking.code)}&action=confirm&token=${confirmToken}`;
        const rejectUrl = `${SITE_URL}/api/booking-action?code=${encodeURIComponent(booking.code)}&action=reject&token=${rejectToken}`;
        return `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:18px;">
        <tr>
          <td style="padding-right:6px;" width="50%">
            <a href="${confirmUrl}" style="display:block;text-align:center;background-color:#16a34a;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:11px 14px;border-radius:10px;">
              Confirm Booking
            </a>
          </td>
          <td style="padding-left:6px;" width="50%">
            <a href="${rejectUrl}" style="display:block;text-align:center;background-color:#dc2626;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:11px 14px;border-radius:10px;">
              Reject &amp; Free Room
            </a>
          </td>
        </tr>
        <tr>
          <td style="padding-right:6px;padding-top:8px;" width="50%">
            <a href="tel:${booking.phone}" style="display:block;text-align:center;background-color:#0b132b;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:10px 14px;border-radius:10px;">
              Call Guest
            </a>
          </td>
          <td style="padding-left:6px;padding-top:8px;" width="50%">
            <a href="https://wa.me/91${booking.phone}" style="display:block;text-align:center;background-color:#25D366;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:10px 14px;border-radius:10px;">
              WhatsApp Guest
            </a>
          </td>
        </tr>
      </table>`;
      })()
    : `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:18px;">
        <tr>
          <td style="padding-right:6px;" width="50%">
            <a href="${invoiceUrl}" style="display:block;text-align:center;background-color:#eab308;color:#0b132b;text-decoration:none;font-weight:700;font-size:13px;padding:11px 14px;border-radius:10px;">
              View / Print Bill
            </a>
          </td>
          <td style="padding-left:6px;" width="50%">
            <a href="https://wa.me/919589018011" style="display:block;text-align:center;background-color:#0b132b;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:11px 14px;border-radius:10px;">
              WhatsApp Support
            </a>
          </td>
        </tr>
      </table>`;

  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#faf8f4;border:1.5px solid #c9a227;border-radius:12px;margin-bottom:16px;">
      <tr>
        <td style="padding:14px 16px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#a68216;font-weight:700;">Booking Code</div>
          <div style="font-size:18px;font-weight:700;color:#0b132b;margin-top:2px;">${booking.code}</div>
        </td>
        <td align="right" style="padding:14px 16px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#a68216;font-weight:700;">Total Tariff</div>
          <div style="font-size:20px;font-weight:700;color:#0b132b;margin-top:2px;">₹${Number(booking.total).toLocaleString("en-IN")}</div>
        </td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      ${rowsHtml}
    </table>
    ${ownerActions}
  `;
}

export async function sendPendingBookingEmails(booking) {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (!user || !pass) {
    console.warn("EMAIL_USER / EMAIL_PASS not set — skipping booking email");
    return { ownerSent: false, guestSent: false, reason: "missing_credentials" };
  }

  const from = `"SmartHotel Grand Suites" <${user}>`;
  const invoiceUrl = `${SITE_URL}/bill/${encodeURIComponent(booking.code)}?phone=${encodeURIComponent(booking.phone)}`;
  const guestPendingHtml = `
    ${bookingSummaryBlock(booking, false).replace(
      /View \/ Print Bill/g,
      "Check Booking Status"
    )}
    <div style="margin-top:16px;padding:16px;background-color:#fffbeb;border:1.5px solid #f59e0b;border-radius:10px;font-size:13px;color:#78350f;line-height:1.6;">
      <strong style="color:#0b132b;">Need Urgent Confirmation or More Details?</strong><br/>
      Your booking is currently <strong>Pending</strong>. For faster confirmation or any questions, contact us directly:<br/>
      <strong>Call / WhatsApp:</strong> <a href="https://wa.me/919589018011" style="color:#166534;font-weight:700;text-decoration:none;">+91 95890 18011</a><br/>
      <strong>Phone:</strong> <a href="tel:9589018011" style="color:#0b132b;font-weight:700;text-decoration:none;">+91 95890 18011</a><br/>
      <strong>Email:</strong> <a href="mailto:${OWNER_EMAIL}" style="color:#0b132b;font-weight:700;text-decoration:none;">${OWNER_EMAIL}</a>
      <div style="margin-top:8px;"><a href="${invoiceUrl}" style="color:#a68216;font-weight:700;">View your booking summary →</a></div>
    </div>
  `;

  let guestSent = false;
  let ownerSent = false;
  let guestError = null;
  let ownerError = null;

  // Send guest pending email FIRST on its own dedicated SMTP connection
  const guestTransporter = getTransporter();
  try {
    await guestTransporter.sendMail({
      from,
      to: booking.email,
      replyTo: OWNER_EMAIL,
      subject: `Booking Request Received - Pending Confirmation (${booking.code}) - SmartHotel Grand Suites`,
      html: wrapHtml({
        badge: "Pending",
        badgeBg: "#fef3c7",
        badgeText: "#92400e",
        title: `Booking Request Received, ${booking.name}!`,
        subtitle:
          "Thank you for choosing SmartHotel Grand Suites, Jabalpur. Your booking request is currently pending confirmation from our reception team. Once confirmed, you will receive a confirmation email along with your official PDF invoice.",
        bodyHtml: guestPendingHtml,
      }),
    });
    guestSent = true;
  } catch (err) {
    guestError = err.message;
    console.error("Guest pending email error:", err.message);
  } finally {
    guestTransporter?.close();
  }

  // Send owner approval email on its own dedicated SMTP connection
  const ownerTransporter = getTransporter();
  try {
    await ownerTransporter.sendMail({
      from,
      to: OWNER_EMAIL,
      replyTo: booking.email,
      subject: `New Booking Request (Pending): ${booking.code} - ${booking.roomName}`,
      html: wrapHtml({
        badge: "Pending Action",
        title: "New Room Booking Request",
        subtitle: "A guest has submitted a booking request. Please confirm or reject (to free the room) below:",
        bodyHtml: bookingSummaryBlock(booking, true),
      }),
    });
    ownerSent = true;
  } catch (err) {
    ownerError = err.message;
    console.error("Owner pending email error:", err.message);
  } finally {
    ownerTransporter?.close();
  }

  return { ownerSent, guestSent, ownerError, guestError };
}

export async function sendConfirmedBookingEmail(booking) {
  const transporter = getTransporter();
  if (!transporter || !booking?.email) return false;
  const from = `"SmartHotel Grand Suites" <${process.env.EMAIL_USER}>`;

  try {
    const pdfBuffer = await buildInvoicePdfBuffer(booking);
    await transporter.sendMail({
      from,
      to: booking.email,
      subject: `Congratulations! Booking Confirmed (${booking.code}) - SmartHotel Grand Suites`,
      html: wrapHtml({
        badge: "Confirmed",
        badgeBg: "#dcfce7",
        badgeText: "#166534",
        title: `Congratulations, ${booking.name}!`,
        subtitle:
          "Great news! Your room reservation at SmartHotel Grand Suites, Jabalpur is now confirmed. Your official PDF invoice is attached to this email.",
        bodyHtml: bookingSummaryBlock(booking, false),
      }),
      attachments: [
        {
          filename: `SmartHotel-${booking.code}.pdf`,
          content: pdfBuffer,
          contentType: "application/pdf",
        },
      ],
    });
    return true;
  } catch (err) {
    console.error("Confirmed booking email error:", err.message);
    return false;
  }
}

export async function sendRejectionEmail(booking) {
  const transporter = getTransporter();
  if (!transporter || !booking?.email) return false;
  const from = `"SmartHotel Grand Suites" <${process.env.EMAIL_USER}>`;
  const bodyHtml = `
    <div style="background-color:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:16px;color:#991b1b;font-size:13px;line-height:1.6;">
      Dear <strong>${booking.name}</strong>, your booking request <strong>${booking.code}</strong> (${booking.roomName}, ${booking.checkIn} to ${booking.checkOut}) could not be accommodated and has been released. Please call us on <strong>+91 95890 18011</strong> for alternate room options.
    </div>
  `;

  try {
    await transporter.sendMail({
      from,
      to: booking.email,
      subject: `Booking Update (${booking.code}) - SmartHotel Grand Suites`,
      html: wrapHtml({
        badge: "Released",
        badgeBg: "#fee2e2",
        badgeText: "#991b1b",
        title: "Room Availability Update",
        bodyHtml,
      }),
    });
    return true;
  } catch (err) {
    console.error("Rejection email error:", err.message);
    return false;
  }
}

export async function sendCancellationEmails(booking) {
  const transporter = getTransporter();
  if (!transporter) return false;
  const from = `"SmartHotel Grand Suites" <${process.env.EMAIL_USER}>`;
  const bodyHtml = `
    <div style="background-color:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:16px;color:#991b1b;font-size:13px;line-height:1.6;">
      Booking <strong>${booking.code}</strong> (${booking.roomName}, ${booking.checkIn} to ${booking.checkOut}) for <strong>${booking.name}</strong> (${booking.phone}) has been marked as <strong>Cancelled</strong>.
    </div>
  `;

  try {
    await Promise.all([
      transporter.sendMail({
        from,
        to: OWNER_EMAIL,
        subject: `Booking Cancelled: ${booking.code}`,
        html: wrapHtml({
          badge: "Cancelled",
          badgeBg: "#fee2e2",
          badgeText: "#991b1b",
          title: "Booking Cancellation Notice",
          bodyHtml,
        }),
      }),
      transporter.sendMail({
        from,
        to: booking.email,
        subject: `Booking Cancelled (${booking.code}) - SmartHotel Grand Suites`,
        html: wrapHtml({
          badge: "Cancelled",
          badgeBg: "#fee2e2",
          badgeText: "#991b1b",
          title: "Your Booking Has Been Cancelled",
          bodyHtml,
        }),
      }),
    ]);
    return true;
  } catch (err) {
    console.error("Cancellation email error:", err.message);
    return false;
  }
}

export async function sendContactEmail(entry) {
  const transporter = getTransporter();
  if (!transporter) return false;
  const from = `"SmartHotel Grand Suites" <${process.env.EMAIL_USER}>`;
  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <tr><td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:13px;width:35%;">Name</td><td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;font-size:13px;">${entry.name}</td></tr>
      <tr><td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:13px;">Mobile</td><td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;font-size:13px;">${entry.phone}</td></tr>
      <tr><td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:13px;">Email</td><td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;font-size:13px;">${entry.email || "Not provided"}</td></tr>
      <tr><td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:13px;">Subject</td><td style="padding:9px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;font-size:13px;">${entry.subject}</td></tr>
      <tr><td style="padding:10px 12px;color:#64748b;font-size:13px;vertical-align:top;">Message</td><td style="padding:10px 12px;font-size:13px;color:#0f172a;line-height:1.5;">${entry.message}</td></tr>
    </table>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:16px;">
      <tr>
        <td style="padding-right:6px;" width="50%">
          <a href="tel:${entry.phone}" style="display:block;text-align:center;background-color:#0b132b;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:11px 14px;border-radius:10px;">Call Guest</a>
        </td>
        <td style="padding-left:6px;" width="50%">
          <a href="https://wa.me/91${entry.phone}" style="display:block;text-align:center;background-color:#16a34a;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:11px 14px;border-radius:10px;">WhatsApp Guest</a>
        </td>
      </tr>
    </table>
  `;

  try {
    await transporter.sendMail({
      from,
      to: OWNER_EMAIL,
      subject: `Website Enquiry: ${entry.subject} - ${entry.name}`,
      html: wrapHtml({
        badge: "New Enquiry",
        title: "New Contact Form Message",
        subtitle: "Someone submitted an enquiry on your Contact page:",
        bodyHtml,
      }),
    });
    return true;
  } catch (err) {
    console.error("Contact email error:", err.message);
    return false;
  }
}
