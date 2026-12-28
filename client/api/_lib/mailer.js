import nodemailer from "nodemailer";

const OWNER_EMAIL = process.env.OWNER_EMAIL || "001stiwari9589@gmail.com";

function getTransporter() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (!user || !pass) return null;

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

function wrapHtml(title, bodyHtml) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <div style="background:#0b132b;color:#ffffff;padding:20px 24px;border-bottom:3px solid #c9a227;">
        <h2 style="margin:0;color:#eab308;font-size:20px;">SmartHotel Grand Suites</h2>
        <p style="margin:4px 0 0;font-size:12px;color:#cbd5e1;">Damoh Naka, Jabalpur, MP • +91 95890 18011</p>
      </div>
      <div style="padding:24px;background:#ffffff;color:#0f172a;font-size:14px;line-height:1.6;">
        <h3 style="margin-top:0;color:#0b132b;">${title}</h3>
        ${bodyHtml}
      </div>
      <div style="background:#faf8f4;padding:14px 24px;font-size:12px;color:#64748b;text-align:center;border-top:1px solid #e2e8f0;">
        SmartHotel Grand Suites • ${OWNER_EMAIL} • +91 95890 18011
      </div>
    </div>
  `;
}

export async function sendBookingEmails(booking) {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn("EMAIL_USER / EMAIL_PASS not set — skipping booking email");
    return false;
  }

  const from = `"SmartHotel Grand Suites" <${process.env.EMAIL_USER}>`;
  const detailsTable = `
    <table style="width:100%;border-collapse:collapse;margin:12px 0;">
      <tr><td style="padding:6px 0;color:#64748b;">Booking Code</td><td style="font-weight:700;">${booking.code}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Guest Name</td><td>${booking.name}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Phone</td><td>${booking.phone}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Email</td><td>${booking.email}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Room</td><td>${booking.roomName}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Check-In</td><td>${booking.checkIn}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Check-Out</td><td>${booking.checkOut}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Guests / Nights</td><td>${booking.guests} Guest(s) • ${booking.nights} Night(s)</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Total Amount</td><td style="font-weight:700;color:#0b132b;">₹${Number(booking.total).toLocaleString("en-IN")}</td></tr>
    </table>
  `;

  try {
    await Promise.all([
      transporter.sendMail({
        from,
        to: OWNER_EMAIL,
        subject: `New Room Booking: ${booking.code} - ${booking.roomName}`,
        html: wrapHtml("New Room Booking Received", detailsTable),
      }),
      transporter.sendMail({
        from,
        to: booking.email,
        subject: `Booking Confirmed (${booking.code}) - SmartHotel Grand Suites`,
        html: wrapHtml(
          "Your Room Booking is Confirmed!",
          `<p>Dear ${booking.name}, thank you for booking with SmartHotel Grand Suites.</p>${detailsTable}`
        ),
      }),
    ]);
    return true;
  } catch (err) {
    console.error("Booking email error:", err.message);
    return false;
  }
}

export async function sendCancellationEmails(booking) {
  const transporter = getTransporter();
  if (!transporter) return false;
  const from = `"SmartHotel Grand Suites" <${process.env.EMAIL_USER}>`;
  const body = `<p>Booking <strong>${booking.code}</strong> (${booking.roomName}, ${booking.checkIn} to ${booking.checkOut}) for <strong>${booking.name}</strong> (${booking.phone}) has been <strong>Cancelled</strong>.</p>`;

  try {
    await Promise.all([
      transporter.sendMail({
        from,
        to: OWNER_EMAIL,
        subject: `Booking Cancelled: ${booking.code}`,
        html: wrapHtml("Booking Cancelled", body),
      }),
      transporter.sendMail({
        from,
        to: booking.email,
        subject: `Booking Cancelled (${booking.code}) - SmartHotel Grand Suites`,
        html: wrapHtml("Your Booking Has Been Cancelled", body),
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
  const body = `
    <p><strong>Name:</strong> ${entry.name}</p>
    <p><strong>Phone:</strong> ${entry.phone}</p>
    <p><strong>Email:</strong> ${entry.email || "Not provided"}</p>
    <p><strong>Subject:</strong> ${entry.subject}</p>
    <p><strong>Message:</strong><br/>${entry.message}</p>
  `;

  try {
    await transporter.sendMail({
      from,
      to: OWNER_EMAIL,
      subject: `Website Enquiry: ${entry.subject} - ${entry.name}`,
      html: wrapHtml("New Contact Enquiry", body),
    });
    return true;
  } catch (err) {
    console.error("Contact email error:", err.message);
    return false;
  }
}
