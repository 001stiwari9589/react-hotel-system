import { updateBookingStatusByCode } from "./_lib/db.js";
import { sendConfirmedBookingEmail, sendRejectionEmail } from "./_lib/mailer.js";
import { verifyBookingAction } from "./_lib/token.js";

function renderResultPage(title, message, isSuccess = true) {
  const accent = isSuccess ? "#16a34a" : "#dc2626";
  const bg = isSuccess ? "#f0fdf4" : "#fef2f2";
  return `<!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title} - SmartHotel Grand Suites</title>
  </head>
  <body style="margin:0;padding:24px;background:#faf8f4;font-family:'Segoe UI',Arial,sans-serif;display:flex;align-items:center;justify-content:center;min-height:90vh;">
    <div style="max-width:480px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 12px 30px rgba(11,19,43,0.1);">
      <div style="background:#0b132b;padding:20px 24px;border-bottom:4px solid #c9a227;">
        <div style="font-family:Georgia,serif;font-size:20px;font-weight:700;color:#ffffff;">
          Smart<span style="color:#eab308;">Hotel</span> Grand Suites
        </div>
      </div>
      <div style="padding:28px 24px;">
        <div style="display:inline-block;padding:6px 12px;border-radius:999px;background:${bg};color:${accent};font-size:12px;font-weight:700;margin-bottom:12px;">
          ${title}
        </div>
        <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#334155;">${message}</p>
        <a href="/" style="display:inline-block;background:#eab308;color:#0b132b;text-decoration:none;font-weight:700;font-size:13px;padding:10px 20px;border-radius:999px;">
          Visit Hotel Website
        </a>
      </div>
    </div>
  </body>
  </html>`;
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).send("Method not allowed");
  }

  const code = String(req.query?.code || "");
  const action = String(req.query?.action || "");
  const token = String(req.query?.token || "");

  if (!["confirm", "reject"].includes(action) || !verifyBookingAction(code, action, token)) {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(403).send(renderResultPage("Invalid or Expired Link", "This booking action link is invalid.", false));
  }

  try {
    const nextStatus = action === "reject" ? "Rejected" : "Confirmed";
    const updated = await updateBookingStatusByCode(code, nextStatus);
    if (!updated) {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      return res.status(404).send(renderResultPage("Booking Not Found", `No booking found with code ${code}.`, false));
    }

    if (action === "reject") {
      await sendRejectionEmail(updated);
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      return res.status(200).send(
        renderResultPage(
          "Room Freed (Booking Rejected)",
          `Booking <strong>${updated.code}</strong> (${updated.roomName}, ${updated.checkIn} to ${updated.checkOut}) has been marked as <strong>Rejected</strong>. The guest has been notified and the room is now available for other guests to book.`,
          true
        )
      );
    }

    await sendConfirmedBookingEmail(updated);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(200).send(
      renderResultPage(
        "Booking Confirmed & Guest Notified",
        `Booking <strong>${updated.code}</strong> (${updated.roomName}, ${updated.checkIn} to ${updated.checkOut}) for <strong>${updated.name}</strong> is now <strong>Confirmed</strong>. The confirmation email with PDF invoice has been sent to the guest.`,
        true
      )
    );
  } catch (err) {
    console.error("Booking action error:", err);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(500).send(renderResultPage("Server Error", "Unable to update booking status right now.", false));
  }
}
