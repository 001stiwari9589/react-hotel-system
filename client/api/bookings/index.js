import { countOverlappingBookings, createBooking } from "../_lib/db.js";
import { sendBookingEmails } from "../_lib/mailer.js";
import { ROOMS } from "../_lib/rooms.js";

const todayIST = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { name, email, phone, roomId, checkIn, checkOut } = req.body || {};
  const guests = Number(req.body?.guests);
  const room = ROOMS.find((r) => r.id === roomId);

  if (!room || !name?.trim() || !/^[a-zA-Z]{2,}(?:\s+[a-zA-Z]+)*$/.test(name.trim())) {
    return res.status(400).json({ error: "Valid full name (letters only) and room selection are required." });
  }
  const cleanEmail = String(email || "").trim().toLowerCase();
  const [localPart, domainPart] = cleanEmail.split("@");
  const blockedDomains = new Set(["test.com", "example.com", "fake.com", "abc.com", "xyz.com", "mailinator.com", "tempmail.com", "yopmail.com"]);
  if (
    !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(cleanEmail) ||
    blockedDomains.has(domainPart) ||
    /^(test|fake|dummy|asdf|qwerty|123456)$/i.test(localPart || "")
  ) {
    return res.status(400).json({ error: "Please enter a valid, real email address." });
  }
  if (!/^[6-9]\d{9}$/.test(phone || "") || /^(\d)\1{9}$/.test(phone || "")) {
    return res.status(400).json({ error: "Please enter a valid 10-digit mobile number." });
  }

  const nights = (Date.parse(checkOut) - Date.parse(checkIn)) / 86400000;
  if (!(nights >= 1 && nights <= 30) || checkIn < todayIST()) {
    return res.status(400).json({ error: "Please select valid check-in and check-out dates." });
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > room.guests) {
    return res.status(400).json({ error: "Invalid guest count for the selected room." });
  }

  const overlap = await countOverlappingBookings(roomId, checkIn, checkOut);
  if (overlap >= room.total) {
    return res.status(400).json({ error: "No rooms available for the selected dates." });
  }

  const extraGuestPerNight = Math.max(0, guests - 1) * 400;
  const total = (room.price + extraGuestPerNight) * nights;

  const booking = await createBooking({
    code: "SH" + Date.now().toString(36).toUpperCase(),
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    roomId,
    roomName: room.name,
    checkIn,
    checkOut,
    guests,
    nights,
    total,
    status: "Confirmed",
  });

  await sendBookingEmails(booking);
  return res.status(201).json(booking);
}
