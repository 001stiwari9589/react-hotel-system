const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const wrapLayout = (title, badgeText, bodyHtml) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f1ea;font-family:'Segoe UI',Arial,sans-serif;color:#1e293b;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f1ea;padding:28px 12px;">
    <tr>
      <td align="center">
        <table width="620" cellpadding="0" cellspacing="0" style="max-width:620px;width:100%;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5dec9;box-shadow:0 8px 30px rgba(11,19,43,0.08);">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#0B132B 0%,#162447 100%);padding:28px 32px;text-align:center;border-bottom:3px solid #C9A227;">
              <div style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#C9A227;font-weight:700;margin-bottom:6px;">
                Aurelia Grand Hotel &amp; Suites
              </div>
              <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:700;font-family:Georgia,serif;">
                ${title}
              </h1>
              <div style="display:inline-block;margin-top:12px;padding:5px 14px;border-radius:999px;background-color:rgba(201,162,39,0.18);border:1px solid #C9A227;color:#f5d77f;font-size:12px;font-weight:600;">
                ${badgeText}
              </div>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:30px 32px;">
              ${bodyHtml}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color:#0B132B;padding:22px 32px;text-align:center;color:#cbd5e1;font-size:12px;line-height:1.6;">
              <div style="color:#C9A227;font-weight:700;margin-bottom:4px;">Aurelia Grand Smart Hotel</div>
              <div>24x7 Concierge &amp; WhatsApp: <a href="https://wa.me/919589018011" style="color:#f5d77f;text-decoration:none;">+91 9589018011</a> | Email: 001stiwari9589@gmail.com</div>
              <div style="margin-top:6px;color:#94a3b8;">© ${new Date().getFullYear()} Aurelia Grand Hotel. All rights reserved.</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

const detailRow = (label, value) => `
  <tr>
    <td style="padding:8px 12px;border-bottom:1px solid #f1ece0;color:#64748b;font-size:13px;width:38%;font-weight:600;">${label}</td>
    <td style="padding:8px 12px;border-bottom:1px solid #f1ece0;color:#0f172a;font-size:14px;font-weight:600;">${value}</td>
  </tr>
`;

const ownerNewBookingTemplate = (booking, room) => {
  const body = `
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">
      Hello Hotel Owner, a new room reservation has been placed on <strong>Aurelia Grand Smart Hotel</strong>.
    </p>
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#faf8f4;border:1px solid #e9e2d0;border-radius:10px;border-collapse:collapse;margin-bottom:20px;">
      ${detailRow("Booking ID", `<span style="color:#9a7611;">${booking.bookingId}</span>`)}
      ${detailRow("Room", `${room.name} (${room.type})`)}
      ${detailRow("Guest Name", booking.guestName)}
      ${detailRow("Guest Email", booking.guestEmail)}
      ${detailRow("Guest Phone", booking.guestPhone)}
      ${detailRow("Guest Address", booking.guestAddress)}
      ${detailRow("Check-In", formatDate(booking.checkIn))}
      ${detailRow("Check-Out", formatDate(booking.checkOut))}
      ${detailRow("Nights / Guests", `${booking.nights} night(s) • ${booking.guests} guest(s)`)}
      ${detailRow("Special Requests", booking.specialRequests || "None")}
      ${detailRow("Subtotal", formatINR(booking.priceBreakdown.subtotal))}
      ${detailRow("GST (12%)", formatINR(booking.priceBreakdown.gst))}
      ${detailRow("Total Amount", `<span style="font-size:16px;color:#0B132B;">${formatINR(booking.priceBreakdown.total)}</span>`)}
      ${detailRow("Status", `${booking.status.toUpperCase()} (${booking.paymentStatus.toUpperCase()})`)}
    </table>
  `;
  return wrapLayout("New Room Booking Received", `Booking #${booking.bookingId}`, body);
};

const guestBookingConfirmationTemplate = (booking, room) => {
  const body = `
    <p style="margin:0 0 14px;font-size:15px;line-height:1.6;">
      Dear <strong>${booking.guestName}</strong>,
    </p>
    <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#475569;">
      Thank you for choosing <strong>Aurelia Grand Hotel</strong>. Your reservation is confirmed and our hospitality team is excited to welcome you.
    </p>
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#faf8f4;border:1px solid #e9e2d0;border-radius:10px;border-collapse:collapse;margin-bottom:20px;">
      ${detailRow("Booking Reference", `<span style="color:#9a7611;">${booking.bookingId}</span>`)}
      ${detailRow("Suite / Room", `${room.name} (${room.type})`)}
      ${detailRow("Check-In", formatDate(booking.checkIn))}
      ${detailRow("Check-Out", formatDate(booking.checkOut))}
      ${detailRow("Duration &amp; Guests", `${booking.nights} night(s), ${booking.guests} guest(s)`)}
      ${detailRow("Subtotal", formatINR(booking.priceBreakdown.subtotal))}
      ${detailRow("GST (12%)", formatINR(booking.priceBreakdown.gst))}
      ${detailRow("Total Payable", `<span style="font-size:16px;color:#0B132B;">${formatINR(booking.priceBreakdown.total)}</span>`)}
    </table>
    <p style="margin:0;font-size:13px;color:#64748b;line-height:1.6;">
      Need airport pickup or special arrangements? Reply to this email or message us anytime on WhatsApp at <strong>+91 9589018011</strong>.
    </p>
  `;
  return wrapLayout("Reservation Confirmed", `Ref: ${booking.bookingId}`, body);
};

const ownerNewEnquiryTemplate = (enquiry) => {
  const body = `
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">
      A new guest enquiry was submitted through the Contact page.
    </p>
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#faf8f4;border:1px solid #e9e2d0;border-radius:10px;border-collapse:collapse;">
      ${detailRow("Name", enquiry.name)}
      ${detailRow("Email", enquiry.email)}
      ${detailRow("Phone", enquiry.phone)}
      ${detailRow("Subject", enquiry.subject)}
      ${detailRow("Message", enquiry.message)}
    </table>
  `;
  return wrapLayout("New Guest Enquiry", "Action Required", body);
};

const guestEnquiryAutoReplyTemplate = (enquiry) => {
  const body = `
    <p style="margin:0 0 14px;font-size:15px;line-height:1.6;">
      Dear <strong>${enquiry.name}</strong>,
    </p>
    <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#475569;">
      We received your enquiry regarding <strong>"${enquiry.subject}"</strong>. Our concierge team will respond within 2 hours.
    </p>
    <div style="background-color:#faf8f4;border-left:4px solid #C9A227;padding:14px 16px;border-radius:6px;font-size:13px;color:#334155;">
      <strong>Your Message:</strong><br/>${enquiry.message}
    </div>
  `;
  return wrapLayout("We Received Your Enquiry", "Concierge Support", body);
};

const bookingStatusUpdateTemplate = (booking, room, recipientRole = "guest") => {
  const intro =
    recipientRole === "owner"
      ? `Booking <strong>${booking.bookingId}</strong> for <strong>${booking.guestName}</strong> has been updated.`
      : `Dear <strong>${booking.guestName}</strong>, the status of your booking <strong>${booking.bookingId}</strong> has been updated.`;

  const body = `
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">${intro}</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#faf8f4;border:1px solid #e9e2d0;border-radius:10px;border-collapse:collapse;">
      ${detailRow("Booking ID", booking.bookingId)}
      ${detailRow("Room", room ? `${room.name} (${room.type})` : "Selected Room")}
      ${detailRow("Check-In / Out", `${formatDate(booking.checkIn)} → ${formatDate(booking.checkOut)}`)}
      ${detailRow("Updated Status", `<span style="color:#9a7611;text-transform:uppercase;">${booking.status}</span>`)}
      ${detailRow("Payment Status", booking.paymentStatus.toUpperCase())}
      ${detailRow("Total Amount", formatINR(booking.priceBreakdown?.total))}
    </table>
  `;
  return wrapLayout(
    `Booking ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}`,
    `Booking #${booking.bookingId}`,
    body
  );
};

module.exports = {
  ownerNewBookingTemplate,
  guestBookingConfirmationTemplate,
  ownerNewEnquiryTemplate,
  guestEnquiryAutoReplyTemplate,
  bookingStatusUpdateTemplate,
};
