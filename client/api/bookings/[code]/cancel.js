import { cancelBookingRecord } from "../../../_lib/db.js";
import { sendCancellationEmails } from "../../../_lib/mailer.js";

const todayIST = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export default async function handler(req, res) {
  if (req.method !== "PATCH") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { code } = req.query || {};
  const phone = String(req.body?.phone || "");
  if (!code || !phone) {
    return res.status(400).json({ error: "Booking code and phone are required." });
  }

  const booking = await cancelBookingRecord(String(code), phone, todayIST());
  if (!booking) {
    return res.status(400).json({ error: "Booking cannot be cancelled." });
  }

  await sendCancellationEmails(booking);
  return res.status(200).json(booking);
}
