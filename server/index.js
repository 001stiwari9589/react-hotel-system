import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { ROOMS } from "./rooms.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");
const BOOKINGS_FILE = path.join(DATA_DIR, "bookings.json");
const CONTACTS_FILE = path.join(DATA_DIR, "contacts.json");

let useMongo = false;
let BookingModel = null;
let ContactModel = null;

try {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/smarthotel", {
    serverSelectionTimeoutMS: 2500,
  });
  useMongo = true;
  BookingModel = mongoose.model(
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
      createdAt: { type: Date, default: Date.now },
    })
  );
  ContactModel = mongoose.model(
    "Contact",
    new mongoose.Schema({
      name: String,
      phone: String,
      email: String,
      subject: String,
      message: String,
      createdAt: { type: Date, default: Date.now },
    })
  );
  console.log("Connected to MongoDB");
} catch {
  console.log("MongoDB not reachable — running with local JSON fallback in server/data/");
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJsonList(filePath) {
  try {
    if (!fs.existsSync(filePath)) return [];
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonList(filePath, list) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(list, null, 2), "utf8");
}

const app = express();
app.use(cors(), express.json());

const bad = (res, msg) => res.status(400).json({ error: msg });
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, storage: useMongo ? "mongodb" : "json" });
});

app.get("/api/rooms", (_req, res) => res.json(ROOMS));

app.get("/api/availability", async (req, res) => {
  const checkIn = String(req.query.checkIn || "");
  const checkOut = String(req.query.checkOut || "");
  if (!checkIn || !checkOut || checkOut <= checkIn) {
    return res.json({ bookedRoomIds: [] });
  }
  let overlapping = [];
  if (useMongo) {
    overlapping = await BookingModel.find(
      { status: "Confirmed", checkIn: { $lt: checkOut }, checkOut: { $gt: checkIn } },
      { roomId: 1 }
    ).lean();
  } else {
    overlapping = readJsonList(BOOKINGS_FILE).filter(
      (b) => b.status === "Confirmed" && b.checkIn < checkOut && b.checkOut > checkIn
    );
  }
  const counts = {};
  for (const item of overlapping) {
    counts[item.roomId] = (counts[item.roomId] || 0) + 1;
  }
  const bookedRoomIds = ROOMS.filter((r) => (counts[r.id] || 0) >= r.total).map((r) => r.id);
  return res.json({ bookedRoomIds });
});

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

  let overlap = 0;
  if (useMongo) {
    overlap = await BookingModel.countDocuments({
      roomId,
      status: "Confirmed",
      checkIn: { $lt: checkOut },
      checkOut: { $gt: checkIn },
    });
  } else {
    const all = readJsonList(BOOKINGS_FILE);
    overlap = all.filter(
      (b) =>
        b.roomId === roomId &&
        b.status === "Confirmed" &&
        b.checkIn < checkOut &&
        b.checkOut > checkIn
    ).length;
  }

  if (overlap >= room.total) {
    return bad(res, "No rooms available for the selected dates.");
  }

  const extraGuestPerNight = Math.max(0, guests - 1) * 400;
  const total = (room.price + extraGuestPerNight) * nights;

  const payload = {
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
  };

  if (useMongo) {
    const booking = await BookingModel.create(payload);
    return res.status(201).json(booking);
  }

  const all = readJsonList(BOOKINGS_FILE);
  const booking = { ...payload, createdAt: new Date().toISOString() };
  all.push(booking);
  writeJsonList(BOOKINGS_FILE, all);
  return res.status(201).json(booking);
});

app.get("/api/booking", async (req, res) => {
  const code = String(req.query.code || "");
  const phone = String(req.query.phone || "");
  if (useMongo) {
    const b = await BookingModel.findOne({ code, phone });
    return b ? res.json(b) : res.status(404).json({ error: "Booking not found." });
  }
  const all = readJsonList(BOOKINGS_FILE);
  const b = all.find((item) => item.code === code && item.phone === phone);
  return b ? res.json(b) : res.status(404).json({ error: "Booking not found." });
});

app.patch("/api/booking-cancel", async (req, res) => {
  const code = String(req.body?.code || "");
  const phone = String(req.body?.phone || "");
  if (useMongo) {
    const b = await BookingModel.findOneAndUpdate(
      { code, phone, checkIn: { $gt: today() } },
      { status: "Cancelled" },
      { new: true }
    );
    return b ? res.json(b) : bad(res, "Booking cannot be cancelled.");
  }
  const all = readJsonList(BOOKINGS_FILE);
  const idx = all.findIndex(
    (item) => item.code === code && item.phone === phone && item.checkIn > today()
  );
  if (idx === -1) return bad(res, "Booking cannot be cancelled.");
  all[idx].status = "Cancelled";
  writeJsonList(BOOKINGS_FILE, all);
  return res.json(all[idx]);
});

app.get("/api/bookings/:code", async (req, res) => {
  if (useMongo) {
    const b = await BookingModel.findOne({ code: req.params.code, phone: req.query.phone });
    return b ? res.json(b) : res.status(404).json({ error: "Booking not found." });
  }
  const all = readJsonList(BOOKINGS_FILE);
  const b = all.find(
    (item) => item.code === req.params.code && item.phone === String(req.query.phone || "")
  );
  return b ? res.json(b) : res.status(404).json({ error: "Booking not found." });
});

app.patch("/api/bookings/:code/cancel", async (req, res) => {
  if (useMongo) {
    const b = await BookingModel.findOneAndUpdate(
      { code: req.params.code, phone: String(req.body.phone), checkIn: { $gt: today() } },
      { status: "Cancelled" },
      { new: true }
    );
    return b ? res.json(b) : bad(res, "Booking cannot be cancelled.");
  }
  const all = readJsonList(BOOKINGS_FILE);
  const idx = all.findIndex(
    (item) =>
      item.code === req.params.code &&
      item.phone === String(req.body.phone || "") &&
      item.checkIn > today()
  );
  if (idx === -1) return bad(res, "Booking cannot be cancelled.");
  all[idx].status = "Cancelled";
  writeJsonList(BOOKINGS_FILE, all);
  return res.json(all[idx]);
});

app.post("/api/contact", async (req, res) => {
  const { name, phone, email, subject, message } = req.body || {};
  if (!name?.trim()) return bad(res, "Please enter your name.");
  if (!/^[6-9]\d{9}$/.test(String(phone || "").trim())) {
    return bad(res, "Please enter a valid 10-digit mobile number.");
  }
  if (email?.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) {
    return bad(res, "Please enter a valid email address.");
  }
  if (!message?.trim()) return bad(res, "Please enter your message.");

  const entry = {
    name: name.trim(),
    phone: String(phone).trim(),
    email: String(email || "").trim(),
    subject: String(subject || "General Enquiry").trim(),
    message: message.trim(),
  };

  if (useMongo) {
    const saved = await ContactModel.create(entry);
    return res.status(201).json({ ok: true, id: saved._id });
  }

  const all = readJsonList(CONTACTS_FILE);
  all.push({ ...entry, id: Date.now().toString(36), createdAt: new Date().toISOString() });
  writeJsonList(CONTACTS_FILE, all);
  return res.status(201).json({ ok: true });
});

const dist = path.join(__dirname, "../client/dist");
app.use(express.static(dist));
app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(dist, "index.html")));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server: http://localhost:${PORT}`));
