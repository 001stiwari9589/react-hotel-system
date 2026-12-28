import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { ROOMS } from "./rooms.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/smarthotel");

const Booking = mongoose.model(
  "Booking",
  new mongoose.Schema({
    code: String,
    name: String,
    email: String,
    phone: String,
    roomId: String,
    roomName: String,
    checkIn: String,
    checkOut: String,
    guests: Number,
    nights: Number,
    total: Number,
    status: { type: String, default: "Confirmed" },
  })
);

const app = express();
app.use(cors(), express.json());

const bad = (res, msg) => res.status(400).json({ error: msg });
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

app.get("/api/rooms", (_req, res) => res.json(ROOMS));

app.post("/api/bookings", async (req, res) => {
  const { name, email, phone, roomId, checkIn, checkOut } = req.body;
  const guests = Number(req.body.guests);
  const room = ROOMS.find((r) => r.id === roomId);

  if (!room || !name?.trim()) return bad(res, "Full name and room selection are required.");
  if (!/^\S+@\S+\.\S+$/.test(email || "")) return bad(res, "Please enter a valid email address.");
  if (!/^[6-9]\d{9}$/.test(phone || "")) return bad(res, "Please enter a valid 10-digit mobile number.");

  const nights = (Date.parse(checkOut) - Date.parse(checkIn)) / 86400000;
  if (!(nights >= 1 && nights <= 30) || checkIn < today()) {
    return bad(res, "Please select valid check-in and check-out dates.");
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > room.guests) {
    return bad(res, "Invalid guest count for the selected room.");
  }

  const overlap = await Booking.countDocuments({
    roomId,
    status: "Confirmed",
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  });
  if (overlap >= room.total) {
    return bad(res, "No rooms available for the selected dates.");
  }

  const extraGuestPerNight = Math.max(0, guests - 1) * 400;
  const total = (room.price + extraGuestPerNight) * nights;

  const booking = await Booking.create({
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
  });
  res.status(201).json(booking);
});

app.get("/api/bookings/:code", async (req, res) => {
  const b = await Booking.findOne({ code: req.params.code, phone: req.query.phone });
  b ? res.json(b) : res.status(404).json({ error: "Booking not found." });
});

app.patch("/api/bookings/:code/cancel", async (req, res) => {
  const b = await Booking.findOneAndUpdate(
    { code: req.params.code, phone: String(req.body.phone), checkIn: { $gt: today() } },
    { status: "Cancelled" },
    { new: true }
  );
  b ? res.json(b) : bad(res, "Booking cannot be cancelled.");
});

const dist = path.join(__dirname, "../client/dist");
app.use(express.static(dist));
app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(dist, "index.html")));

app.listen(5000, () => console.log("Server: http://localhost:5000"));
