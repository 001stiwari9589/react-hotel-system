/**
 * Responsive, email-client-safe HTML templates for Smart Hotel Room Booking System
 * Uses table-based layout and inline CSS for Gmail, Outlook, and Apple Mail compatibility.
 */

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatINR(val) {
  const num = Number(val) || 0;
  return "₹" + Math.round(num).toLocaleString("en-IN");
}

function emailShell({ title, badgeText, badgeBg, badgeColor, subtitle, bodyHtml, footerEmail }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#0b132b;font-family:'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;color:#1e293b;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#0b132b;padding:28px 12px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:640px;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #1e293b;">
          <!-- Header -->
          <tr>
            <td style="background-color:#0b132b;padding:34px 28px;text-align:center;border-bottom:3px solid #c9a227;">
              <div style="display:inline-block;width:52px;height:52px;line-height:52px;border-radius:50%;background-color:#c9a227;color:#0b132b;font-size:24px;font-weight:700;margin-bottom:12px;">
                ★
              </div>
              <h1 style="margin:0;font-size:22px;font-weight:700;letter-spacing:1.2px;color:#ffffff;text-transform:uppercase;">
                SMART HOTEL <span style="color:#c9a227;">&amp; SUITES</span>
              </h1>
              <p style="margin:6px 0 0 0;font-size:12px;letter-spacing:2px;color:#cbd5e1;text-transform:uppercase;">
                Luxury Hospitality &amp; Smart Reservations
              </p>
            </td>
          </tr>

          <!-- Status Banner -->
          <tr>
            <td style="background-color:#f8fafc;padding:22px 28px;text-align:center;border-bottom:1px solid #e2e8f0;">
              <span style="display:inline-block;background-color:${badgeBg};color:${badgeColor};font-size:12px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;padding:6px 16px;border-radius:999px;">
                ${escapeHtml(badgeText)}
              </span>
              <p style="margin:10px 0 0 0;font-size:14px;color:#475569;line-height:1.5;">
                ${subtitle}
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:28px;">
              ${bodyHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#0b132b;color:#94a3b8;padding:24px 28px;text-align:center;font-size:12px;line-height:1.7;">
              <p style="margin:0 0 4px 0;color:#ffffff;font-weight:600;font-size:13px;">
                Smart Hotel &amp; Suites
              </p>
              <p style="margin:0 0 8px 0;">
                Lakeview Promenade, Bhopal, Madhya Pradesh • +91 95890 18011 • concierge@smarthotel.in
              </p>
              <p style="margin:0;font-size:11px;color:#64748b;">
                Sent to ${escapeHtml(footerEmail)} • © ${new Date().getFullYear()} Smart Hotel &amp; Suites
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function generateBookingEmailHtml(booking, options = {}) {
  const {
    id = "BK-N/A",
    name = "Guest",
    email = "N/A",
    phone = "N/A",
    roomType = "Deluxe Room",
    checkIn = "N/A",
    checkOut = "N/A",
    numberOfNights = 1,
    guests = 1,
    addOns = [],
    subtotal = 0,
    discountAmount = 0,
    taxes = 0,
    promoCode = null,
    totalBill = 0,
    bookedAt = new Date().toLocaleDateString("en-IN"),
  } = booking;

  const isOwner = options.isOwner !== false;
  const targetEmail = options.targetEmail || "001stiwari9589@gmail.com";
  const addOnsArr = Array.isArray(addOns) ? addOns : [];
  const addOnsText = addOnsArr.length > 0 ? addOnsArr.map(escapeHtml).join(", ") : "None";

  const bodyHtml = `
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:20px;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
      <tr>
        <td style="padding:16px 18px;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="font-size:12px;color:#64748b;text-transform:uppercase;letter-spacing:0.8px;">Booking Reference</td>
              <td align="right" style="font-size:12px;color:#64748b;text-transform:uppercase;letter-spacing:0.8px;">Booked On</td>
            </tr>
            <tr>
              <td style="font-size:18px;font-weight:700;color:#0b132b;padding-top:4px;">${escapeHtml(id)}</td>
              <td align="right" style="font-size:14px;font-weight:600;color:#334155;padding-top:4px;">${escapeHtml(bookedAt)}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <h3 style="margin:0 0 10px 0;font-size:14px;text-transform:uppercase;letter-spacing:0.8px;color:#0b132b;border-bottom:2px solid #c9a227;padding-bottom:6px;">
      Guest Information
    </h3>
    <table width="100%" cellpadding="6" cellspacing="0" border="0" style="margin-bottom:20px;font-size:14px;">
      <tr>
        <td width="38%" style="color:#64748b;">Guest Name</td>
        <td style="font-weight:600;color:#0f172a;">${escapeHtml(name)}</td>
      </tr>
      <tr>
        <td style="color:#64748b;">Email Address</td>
        <td style="font-weight:600;color:#0f172a;">${escapeHtml(email)}</td>
      </tr>
      <tr>
        <td style="color:#64748b;">Phone Number</td>
        <td style="font-weight:600;color:#0f172a;">${escapeHtml(phone)}</td>
      </tr>
    </table>

    <h3 style="margin:0 0 10px 0;font-size:14px;text-transform:uppercase;letter-spacing:0.8px;color:#0b132b;border-bottom:2px solid #c9a227;padding-bottom:6px;">
      Reservation Summary
    </h3>
    <table width="100%" cellpadding="8" cellspacing="0" border="0" style="margin-bottom:20px;font-size:14px;border:1px solid #e2e8f0;border-radius:8px;">
      <tr style="background-color:#f8fafc;">
        <td style="color:#64748b;border-bottom:1px solid #e2e8f0;">Room / Suite</td>
        <td align="right" style="font-weight:700;color:#0b132b;border-bottom:1px solid #e2e8f0;">${escapeHtml(roomType)}</td>
      </tr>
      <tr>
        <td style="color:#64748b;border-bottom:1px solid #e2e8f0;">Check-In</td>
        <td align="right" style="font-weight:600;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(checkIn)} (from 2:00 PM)</td>
      </tr>
      <tr style="background-color:#f8fafc;">
        <td style="color:#64748b;border-bottom:1px solid #e2e8f0;">Check-Out</td>
        <td align="right" style="font-weight:600;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(checkOut)} (until 11:00 AM)</td>
      </tr>
      <tr>
        <td style="color:#64748b;border-bottom:1px solid #e2e8f0;">Duration &amp; Guests</td>
        <td align="right" style="font-weight:600;color:#0f172a;border-bottom:1px solid #e2e8f0;">${numberOfNights} Night(s) • ${guests} Guest(s)</td>
      </tr>
      <tr style="background-color:#f8fafc;">
        <td style="color:#64748b;">Add-Ons</td>
        <td align="right" style="font-weight:600;color:#0f172a;">${addOnsText}</td>
      </tr>
    </table>

    <h3 style="margin:0 0 10px 0;font-size:14px;text-transform:uppercase;letter-spacing:0.8px;color:#0b132b;border-bottom:2px solid #c9a227;padding-bottom:6px;">
      Payment Breakdown
    </h3>
    <table width="100%" cellpadding="6" cellspacing="0" border="0" style="font-size:14px;margin-bottom:18px;">
      <tr>
        <td style="color:#64748b;">Subtotal (Room + Add-Ons)</td>
        <td align="right" style="font-weight:600;">${formatINR(subtotal || totalBill)}</td>
      </tr>
      ${
        Number(discountAmount) > 0
          ? `<tr>
              <td style="color:#15803d;">Promo Discount ${promoCode ? `(${escapeHtml(promoCode)})` : ""}</td>
              <td align="right" style="font-weight:600;color:#15803d;">- ${formatINR(discountAmount)}</td>
            </tr>`
          : ""
      }
      ${
        Number(taxes) > 0
          ? `<tr>
              <td style="color:#64748b;">Taxes &amp; GST (12%)</td>
              <td align="right" style="font-weight:600;">${formatINR(taxes)}</td>
            </tr>`
          : ""
      }
      <tr>
        <td colspan="2" style="border-top:2px solid #0b132b;padding-top:10px;"></td>
      </tr>
      <tr>
        <td style="font-size:16px;font-weight:700;color:#0b132b;">Total Amount</td>
        <td align="right" style="font-size:20px;font-weight:800;color:#b45309;">${formatINR(totalBill)}</td>
      </tr>
    </table>

    <div style="background-color:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:14px 16px;font-size:13px;color:#78350f;line-height:1.6;">
      <strong>Check-in Information:</strong> Please present a valid government photo ID at the front desk upon arrival. For early check-in or chauffeur pickup, contact our 24/7 concierge at <strong>+91 95890 18011</strong>.
    </div>
  `;

  return emailShell({
    title: isOwner ? `New Booking Received - ${id}` : `Booking Confirmed - ${id}`,
    badgeText: isOwner ? "New Booking Received" : "Booking Confirmed",
    badgeBg: isOwner ? "#fef3c7" : "#dcfce7",
    badgeColor: isOwner ? "#92400e" : "#166534",
    subtitle: isOwner
      ? `A new reservation has been placed by <strong>${escapeHtml(name)}</strong>.`
      : `Dear <strong>${escapeHtml(name)}</strong>, thank you for choosing Smart Hotel &amp; Suites. Your stay is confirmed.`,
    bodyHtml,
    footerEmail: targetEmail,
  });
}

function generateCancellationEmailHtml(booking, options = {}) {
  const isOwner = options.isOwner !== false;
  const targetEmail = options.targetEmail || "001stiwari9589@gmail.com";

  const bodyHtml = `
    <p style="font-size:14px;color:#334155;line-height:1.6;margin-top:0;">
      ${
        isOwner
          ? `Guest <strong>${escapeHtml(booking.name)}</strong> (${escapeHtml(booking.email)}) has cancelled reservation <strong>${escapeHtml(booking.id)}</strong>.`
          : `Dear <strong>${escapeHtml(booking.name)}</strong>, your reservation <strong>${escapeHtml(booking.id)}</strong> has been cancelled as requested.`
      }
    </p>
    <table width="100%" cellpadding="8" cellspacing="0" border="0" style="border:1px solid #e2e8f0;border-radius:8px;font-size:14px;">
      <tr style="background-color:#f8fafc;">
        <td style="color:#64748b;">Booking ID</td>
        <td align="right" style="font-weight:700;">${escapeHtml(booking.id)}</td>
      </tr>
      <tr>
        <td style="color:#64748b;">Room / Suite</td>
        <td align="right" style="font-weight:600;">${escapeHtml(booking.roomType)}</td>
      </tr>
      <tr style="background-color:#f8fafc;">
        <td style="color:#64748b;">Dates</td>
        <td align="right" style="font-weight:600;">${escapeHtml(booking.checkIn)} → ${escapeHtml(booking.checkOut)}</td>
      </tr>
      <tr>
        <td style="color:#64748b;">Total Bill</td>
        <td align="right" style="font-weight:700;">${formatINR(booking.totalBill)}</td>
      </tr>
    </table>
  `;

  return emailShell({
    title: `Booking Cancelled - ${booking.id}`,
    badgeText: "Booking Cancelled",
    badgeBg: "#fee2e2",
    badgeColor: "#991b1b",
    subtitle: "Reservation status has been updated to Cancelled.",
    bodyHtml,
    footerEmail: targetEmail,
  });
}

function generateContactEmailHtml(contactData, options = {}) {
  const targetEmail = options.targetEmail || "001stiwari9589@gmail.com";
  const bodyHtml = `
    <table width="100%" cellpadding="8" cellspacing="0" border="0" style="border:1px solid #e2e8f0;border-radius:8px;font-size:14px;margin-bottom:16px;">
      <tr style="background-color:#f8fafc;">
        <td width="30%" style="color:#64748b;">From</td>
        <td style="font-weight:700;">${escapeHtml(contactData.name)}</td>
      </tr>
      <tr>
        <td style="color:#64748b;">Email</td>
        <td style="font-weight:600;">${escapeHtml(contactData.email)}</td>
      </tr>
      <tr style="background-color:#f8fafc;">
        <td style="color:#64748b;">Phone</td>
        <td style="font-weight:600;">${escapeHtml(contactData.phone || "Not provided")}</td>
      </tr>
      <tr>
        <td style="color:#64748b;">Subject</td>
        <td style="font-weight:600;">${escapeHtml(contactData.subject || "General Enquiry")}</td>
      </tr>
    </table>
    <div style="background-color:#f8fafc;border-left:4px solid #c9a227;padding:14px 16px;font-size:14px;color:#1e293b;line-height:1.6;">
      ${escapeHtml(contactData.message).replace(/\n/g, "<br/>")}
    </div>
  `;

  return emailShell({
    title: `New Contact Enquiry - ${contactData.subject || "General"}`,
    badgeText: "New Guest Enquiry",
    badgeBg: "#e0f2fe",
    badgeColor: "#075985",
    subtitle: `Message submitted via the Contact page by <strong>${escapeHtml(contactData.name)}</strong>.`,
    bodyHtml,
    footerEmail: targetEmail,
  });
}

module.exports = {
  generateBookingEmailHtml,
  generateCancellationEmailHtml,
  generateContactEmailHtml,
};
