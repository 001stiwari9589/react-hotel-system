import { findBooking } from "./_lib/db.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { code, phone } = req.query || {};
    if (!code || !phone) {
      return res.status(400).json({ error: "Booking code and phone are required." });
    }

    const booking = await findBooking(String(code), String(phone));
    return booking
      ? res.status(200).json(booking)
      : res.status(404).json({ error: "Booking not found." });
  } catch (err) {
    console.error("Find booking error:", err);
    return res.status(500).json({ error: "Unable to load booking details." });
  }
}
