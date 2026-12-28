import { getBookedRoomIds } from "./_lib/db.js";
import { ROOMS } from "./_lib/rooms.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const checkIn = String(req.query?.checkIn || "");
    const checkOut = String(req.query?.checkOut || "");
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      return res.status(200).json({ bookedRoomIds: [] });
    }
    const bookedRoomIds = await getBookedRoomIds(checkIn, checkOut, ROOMS);
    return res.status(200).json({ bookedRoomIds });
  } catch (err) {
    console.error("Availability error:", err);
    return res.status(200).json({ bookedRoomIds: [] });
  }
}
