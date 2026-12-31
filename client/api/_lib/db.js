import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";

const TMP_BOOKINGS = path.join("/tmp", "smarthotel-bookings.json");
const TMP_CONTACTS = path.join("/tmp", "smarthotel-contacts.json");

let cachedConn = globalThis.__smartHotelMongo || null;

const bookingSchema = new mongoose.Schema({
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
});

const contactSchema = new mongoose.Schema({
  name: String,
  phone: String,
  email: String,
  subject: String,
  message: String,
  createdAt: { type: Date, default: Date.now },
});

const BookingModel = mongoose.models.Booking || mongoose.model("Booking", bookingSchema);
const ContactModel = mongoose.models.Contact || mongoose.model("Contact", contactSchema);

export let lastMongoError = null;

export async function connectMongo() {
  const uri = process.env.MONGO_URI;
  if (!uri) return false;
  if (cachedConn && mongoose.connection.readyState === 1) return true;
  try {
    cachedConn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    globalThis.__smartHotelMongo = cachedConn;
    lastMongoError = null;
    return true;
  } catch (err) {
    lastMongoError = err.message;
    console.error("MongoDB connect error:", err.message);
    return false;
  }
}

function readTmp(file) {
  try {
    if (!fs.existsSync(file)) return [];
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function writeTmp(file, list) {
  fs.writeFileSync(file, JSON.stringify(list, null, 2), "utf8");
}

export async function countOverlappingBookings(roomId, checkIn, checkOut) {
  if (await connectMongo()) {
    return BookingModel.countDocuments({
      roomId,
      status: { $in: ["Pending", "Confirmed"] },
      checkIn: { $lt: checkOut },
      checkOut: { $gt: checkIn },
    });
  }
  return readTmp(TMP_BOOKINGS).filter(
    (b) =>
      b.roomId === roomId &&
      (b.status === "Pending" || b.status === "Confirmed") &&
      b.checkIn < checkOut &&
      b.checkOut > checkIn
  ).length;
}

export async function createBooking(payload) {
  if (await connectMongo()) {
    return BookingModel.create(payload);
  }
  const all = readTmp(TMP_BOOKINGS);
  const booking = { ...payload, createdAt: new Date().toISOString() };
  all.push(booking);
  writeTmp(TMP_BOOKINGS, all);
  return booking;
}

export async function findBooking(code, phone) {
  const cleanCode = String(code || "").trim().toUpperCase();
  const cleanPhone = String(phone || "").replace(/\D/g, "").slice(-10);
  if (await connectMongo()) {
    return BookingModel.findOne({ code: cleanCode, phone: cleanPhone }).lean();
  }
  return (
    readTmp(TMP_BOOKINGS).find((b) => b.code === cleanCode && b.phone === cleanPhone) || null
  );
}

export async function cancelBookingRecord(code, phone, todayStr) {
  if (await connectMongo()) {
    return BookingModel.findOneAndUpdate(
      { code, phone, checkIn: { $gt: todayStr } },
      { status: "Cancelled" },
      { new: true }
    );
  }
  const all = readTmp(TMP_BOOKINGS);
  const idx = all.findIndex((b) => b.code === code && b.phone === phone && b.checkIn > todayStr);
  if (idx === -1) return null;
  all[idx].status = "Cancelled";
  writeTmp(TMP_BOOKINGS, all);
  return all[idx];
}

export async function getBookedRoomIds(checkIn, checkOut, rooms) {
  if (await connectMongo()) {
    const overlapping = await BookingModel.find(
      {
        status: { $in: ["Pending", "Confirmed"] },
        checkIn: { $lt: checkOut },
        checkOut: { $gt: checkIn },
      },
      { roomId: 1 }
    ).lean();

    const counts = {};
    for (const item of overlapping) {
      counts[item.roomId] = (counts[item.roomId] || 0) + 1;
    }
    return rooms.filter((r) => (counts[r.id] || 0) >= r.total).map((r) => r.id);
  }

  const all = readTmp(TMP_BOOKINGS).filter(
    (b) =>
      (b.status === "Pending" || b.status === "Confirmed") &&
      b.checkIn < checkOut &&
      b.checkOut > checkIn
  );
  const counts = {};
  for (const item of all) {
    counts[item.roomId] = (counts[item.roomId] || 0) + 1;
  }
  return rooms.filter((r) => (counts[r.id] || 0) >= r.total).map((r) => r.id);
}

export async function updateBookingStatusByCode(code, status) {
  if (await connectMongo()) {
    return BookingModel.findOneAndUpdate({ code }, { status }, { new: true });
  }
  const all = readTmp(TMP_BOOKINGS);
  const idx = all.findIndex((b) => b.code === code);
  if (idx === -1) return null;
  all[idx].status = status;
  writeTmp(TMP_BOOKINGS, all);
  return all[idx];
}

export async function saveContactRecord(entry) {
  if (await connectMongo()) {
    return ContactModel.create(entry);
  }
  const all = readTmp(TMP_CONTACTS);
  const saved = { ...entry, id: Date.now().toString(36), createdAt: new Date().toISOString() };
  all.push(saved);
  writeTmp(TMP_CONTACTS, all);
  return saved;
}

export async function listAllBookings() {
  if (await connectMongo()) {
    return BookingModel.find({}).sort({ createdAt: -1 }).lean();
  }
  return [...readTmp(TMP_BOOKINGS)].reverse();
}

export async function listAllContacts() {
  if (await connectMongo()) {
    return ContactModel.find({}).sort({ createdAt: -1 }).lean();
  }
  return [...readTmp(TMP_CONTACTS)].reverse();
}

export async function deleteBookingByCode(code) {
  if (await connectMongo()) {
    const res = await BookingModel.deleteOne({ code });
    return res.deletedCount > 0;
  }
  const all = readTmp(TMP_BOOKINGS);
  const next = all.filter((b) => b.code !== code);
  if (next.length === all.length) return false;
  writeTmp(TMP_BOOKINGS, next);
  return true;
}

export async function clearAllBookings() {
  if (await connectMongo()) {
    const res = await BookingModel.updateMany(
      { status: { $in: ["Pending", "Confirmed"] } },
      { status: "Cancelled" }
    );
    return res.modifiedCount || 0;
  }
  const all = readTmp(TMP_BOOKINGS);
  let count = 0;
  for (const b of all) {
    if (b.status === "Pending" || b.status === "Confirmed") {
      b.status = "Cancelled";
      count += 1;
    }
  }
  writeTmp(TMP_BOOKINGS, all);
  return count;
}
