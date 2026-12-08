require("dotenv").config();
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const {
  getAdminEmail,
  sendBookingNotification,
  sendCancellationNotification,
  sendContactNotification,
  getLatestEmailHtml,
} = require("./emailService");

const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, "records.json");
const ADMIN_USER = process.env.ADMIN_USER || "admin";
const ADMIN_PASS = process.env.ADMIN_PASS || "Admin@2026";
const ADMIN_SECRET = process.env.ADMIN_SECRET || "smart_hotel_admin_secret_2026";

const DEFAULT_ROOMS = [
  {
    id: "RM-101",
    name: "AC Deluxe Room",
    category: "AC Room",
    price: 2500,
    capacity: 2,
    size: "340 sq ft",
    rating: 4.8,
    image: "/img/hotel-01.jpg",
    amenities: ["King Bed", "High-Speed Wi-Fi", "Smart TV", "Rain Shower", "Mini Bar"],
    description:
      "Refined air-conditioned sanctuary featuring a plush king-size bed, acoustic glazing, and warm ambient lighting.",
    available: true,
  },
  {
    id: "RM-102",
    name: "Luxury Royal Suite",
    category: "Luxury Suite",
    price: 5000,
    capacity: 4,
    size: "620 sq ft",
    rating: 4.9,
    image: "/img/hotel-02.jpg",
    amenities: ["Private Balcony", "Jacuzzi", "Complimentary Breakfast", "VIP Lounge", "Butler Service"],
    description:
      "Expansive royal suite with separate living parlor, marble soaking tub, private balcony, and club lounge privileges.",
    available: true,
  },
  {
    id: "RM-103",
    name: "Presidential Penthouse",
    category: "Presidential",
    price: 7500,
    capacity: 4,
    size: "980 sq ft",
    rating: 5.0,
    image: "/img/hotel-03.jpg",
    amenities: ["Panoramic View", "Private Terrace", "Chauffeur Pickup", "Spa Bath", "24/7 Butler"],
    description:
      "Top-floor flagship penthouse offering panoramic skyline views, private dining terrace, and dedicated personal butler.",
    available: true,
  },
  {
    id: "RM-104",
    name: "Executive Heritage Suite",
    category: "Executive",
    price: 4200,
    capacity: 3,
    size: "510 sq ft",
    rating: 4.8,
    image: "/img/hotel-04.jpg",
    amenities: ["Workstation", "Espresso Bar", "High-Speed Wi-Fi", "Breakfast Included", "Smart Lock"],
    description:
      "Designed for discerning business travelers with an ergonomic workspace, artisanal coffee bar, and express check-in.",
    available: true,
  },
  {
    id: "RM-105",
    name: "Family Garden Suite",
    category: "Family Suite",
    price: 5800,
    capacity: 5,
    size: "740 sq ft",
    rating: 4.9,
    image: "/img/hotel-05.jpg",
    amenities: ["Two Queen Beds", "Garden Terrace", "Kids Welcome Kit", "Smart TV", "Dining Area"],
    description:
      "Spacious dual-bed suite overlooking manicured gardens, ideal for families seeking comfort and privacy.",
    available: true,
  },
  {
    id: "RM-106",
    name: "Classic Comfort Room",
    category: "Standard",
    price: 1800,
    capacity: 2,
    size: "280 sq ft",
    rating: 4.6,
    image: "/img/hotel-06.jpg",
    amenities: ["Queen Bed", "Wi-Fi", "Tea & Coffee Maker", "24/7 Room Service"],
    description:
      "Thoughtfully appointed classic room with crisp Egyptian cotton linens and all modern essentials.",
    available: true,
  },
];

function getRecords() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const initialData = {
        rooms: DEFAULT_ROOMS,
        bookings: [],
        vipMembers: [],
        contacts: [],
      };
      fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2), "utf8");
      return initialData;
    }
    const rawData = fs.readFileSync(DATA_FILE, "utf8");
    const parsed = JSON.parse(rawData || "{}");
    let changed = false;
    if (!Array.isArray(parsed.rooms) || parsed.rooms.length === 0) {
      parsed.rooms = DEFAULT_ROOMS;
      changed = true;
    }
    if (!Array.isArray(parsed.bookings)) {
      parsed.bookings = [];
      changed = true;
    }
    if (!Array.isArray(parsed.vipMembers)) {
      parsed.vipMembers = [];
      changed = true;
    }
    if (!Array.isArray(parsed.contacts)) {
      parsed.contacts = [];
      changed = true;
    }
    if (changed) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(parsed, null, 2), "utf8");
    }
    return parsed;
  } catch (error) {
    console.error("[SERVER] Error reading records.json:", error);
    return { rooms: DEFAULT_ROOMS, bookings: [], vipMembers: [], contacts: [] };
  }
}

function saveRecords(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
    return true;
  } catch (error) {
    console.error("[SERVER] Error writing records.json:", error);
    return false;
  }
}

function parseRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
      if (body.length > 2 * 1024 * 1024) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(payload));
}

// HMAC-signed admin token helpers
function createAdminToken(username) {
  const payload = Buffer.from(
    JSON.stringify({ user: username, role: "admin", exp: Date.now() + 24 * 60 * 60 * 1000 })
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", ADMIN_SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifyAdminToken(req) {
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ")) return null;
  const token = auth.slice(7).trim();
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expectedSig = crypto.createHmac("sha256", ADMIN_SECRET).update(payload).digest("base64url");
  if (sig !== expectedSig) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (decoded.exp && decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

function hasDateOverlap(bookings, roomType, checkIn, checkOut) {
  const start = new Date(checkIn).getTime();
  const end = new Date(checkOut).getTime();
  return bookings.some((b) => {
    if (b.status === "Cancelled") return false;
    if ((b.roomType || "").toLowerCase() !== (roomType || "").toLowerCase()) return false;
    const bStart = new Date(b.checkIn).getTime();
    const bEnd = new Date(b.checkOut).getTime();
    return bStart < end && bEnd > start;
  });
}

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .concat(["http://127.0.0.1:5173"]);

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  } else {
    res.setHeader("Access-Control-Allow-Origin", allowedOrigins[0]);
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = parsedUrl.pathname.replace(/\/+$/, "") || "/";

  // Health check
  if (req.method === "GET" && pathname === "/api/health") {
    return sendJson(res, 200, { success: true, status: "ok", timestamp: new Date().toISOString() });
  }

  // GET /api/records
  if (req.method === "GET" && pathname === "/api/records") {
    return sendJson(res, 200, { success: true, data: getRecords() });
  }

  // GET /api/latest-email
  if (req.method === "GET" && pathname === "/api/latest-email") {
    const html = getLatestEmailHtml();
    if (html) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(html);
    } else {
      sendJson(res, 404, { success: false, message: "No booking emails generated yet." });
    }
    return;
  }

  // ==================== ROOMS ====================
  if (req.method === "GET" && pathname === "/api/rooms") {
    const records = getRecords();
    return sendJson(res, 200, { success: true, rooms: records.rooms });
  }

  if (req.method === "POST" && pathname === "/api/rooms") {
    if (!verifyAdminToken(req)) {
      return sendJson(res, 401, { success: false, error: "Unauthorized. Admin login required." });
    }
    try {
      const body = await parseRequestBody(req);
      if (!body.name || !body.price) {
        return sendJson(res, 400, { success: false, error: "Room name and price are required." });
      }
      const records = getRecords();
      const newRoom = {
        id: "RM-" + Date.now().toString().slice(-4),
        name: String(body.name).trim(),
        category: String(body.category || "AC Room").trim(),
        price: Number(body.price) || 2000,
        capacity: Number(body.capacity) || 2,
        size: String(body.size || "350 sq ft").trim(),
        rating: Number(body.rating) || 4.8,
        image: String(body.image || "/img/hotel-01.jpg").trim(),
        amenities: Array.isArray(body.amenities)
          ? body.amenities
          : String(body.amenities || "Wi-Fi, AC, Smart TV")
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
        description: String(body.description || "Luxury room with modern amenities.").trim(),
        available: body.available !== false,
      };
      records.rooms.unshift(newRoom);
      saveRecords(records);
      return sendJson(res, 201, { success: true, room: newRoom });
    } catch {
      return sendJson(res, 400, { success: false, error: "Invalid room payload." });
    }
  }

  if (req.method === "PUT" && pathname.startsWith("/api/rooms/")) {
    if (!verifyAdminToken(req)) {
      return sendJson(res, 401, { success: false, error: "Unauthorized. Admin login required." });
    }
    const roomId = decodeURIComponent(pathname.replace("/api/rooms/", ""));
    try {
      const body = await parseRequestBody(req);
      const records = getRecords();
      const idx = records.rooms.findIndex((r) => String(r.id) === roomId);
      if (idx === -1) {
        return sendJson(res, 404, { success: false, error: "Room not found." });
      }
      records.rooms[idx] = {
        ...records.rooms[idx],
        ...body,
        id: records.rooms[idx].id,
        price: body.price !== undefined ? Number(body.price) : records.rooms[idx].price,
        capacity: body.capacity !== undefined ? Number(body.capacity) : records.rooms[idx].capacity,
      };
      saveRecords(records);
      return sendJson(res, 200, { success: true, room: records.rooms[idx] });
    } catch {
      return sendJson(res, 400, { success: false, error: "Invalid update payload." });
    }
  }

  if (req.method === "DELETE" && pathname.startsWith("/api/rooms/")) {
    if (!verifyAdminToken(req)) {
      return sendJson(res, 401, { success: false, error: "Unauthorized. Admin login required." });
    }
    const roomId = decodeURIComponent(pathname.replace("/api/rooms/", ""));
    const records = getRecords();
    const before = records.rooms.length;
    records.rooms = records.rooms.filter((r) => String(r.id) !== roomId);
    if (records.rooms.length === before) {
      return sendJson(res, 404, { success: false, error: "Room not found." });
    }
    saveRecords(records);
    return sendJson(res, 200, { success: true, message: "Room deleted." });
  }

  // ==================== BOOKINGS ====================
  if (req.method === "GET" && pathname === "/api/bookings") {
    const records = getRecords();
    const emailFilter = parsedUrl.searchParams.get("email");
    let bookings = records.bookings;
    if (emailFilter) {
      bookings = bookings.filter((b) => (b.email || "").toLowerCase() === emailFilter.toLowerCase());
    }
    return sendJson(res, 200, { success: true, bookings });
  }

  if (req.method === "POST" && (pathname === "/api/booking" || pathname === "/api/bookings")) {
    try {
      const body = await parseRequestBody(req);
      const name = String(body.name || "").trim();
      const email = String(body.email || "").trim();
      const phoneDigits = String(body.phone || "").replace(/\D/g, "");
      const roomType = String(body.roomType || "").trim();
      const checkIn = String(body.checkIn || "").trim();
      const checkOut = String(body.checkOut || "").trim();
      const guests = Number(body.guests) || 1;

      if (!name) return sendJson(res, 400, { success: false, error: "Guest name is required." });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return sendJson(res, 400, { success: false, error: "Please provide a valid email address." });
      }
      if (phoneDigits.length !== 10) {
        return sendJson(res, 400, { success: false, error: "Please provide a valid 10-digit phone number." });
      }
      if (!roomType || !checkIn || !checkOut) {
        return sendJson(res, 400, { success: false, error: "Room type, check-in, and check-out dates are required." });
      }

      const ciDate = new Date(checkIn);
      const coDate = new Date(checkOut);
      if (Number.isNaN(ciDate.getTime()) || Number.isNaN(coDate.getTime()) || coDate <= ciDate) {
        return sendJson(res, 400, { success: false, error: "Check-out date must be after check-in date." });
      }

      const records = getRecords();
      const matchedRoom = records.rooms.find(
        (r) => r.name.toLowerCase() === roomType.toLowerCase()
      );
      if (matchedRoom && guests > matchedRoom.capacity) {
        return sendJson(res, 400, {
          success: false,
          error: `Selected room supports up to ${matchedRoom.capacity} guest(s).`,
        });
      }

      if (hasDateOverlap(records.bookings, roomType, checkIn, checkOut)) {
        return sendJson(res, 409, {
          success: false,
          error: `${roomType} is already booked for the selected dates. Please choose different dates or another suite.`,
        });
      }

      const numberOfNights = Math.max(1, Math.round((coDate - ciDate) / 86400000));
      const newBooking = {
        ...body,
        id: "BK-" + Date.now().toString().slice(-6),
        name,
        email,
        phone: phoneDigits,
        roomType,
        checkIn,
        checkOut,
        numberOfNights,
        guests,
        status: "Confirmed",
        bookedAt: new Date().toLocaleDateString("en-IN"),
        recordedAt: new Date().toISOString(),
      };

      records.bookings.unshift(newBooking);
      saveRecords(records);
      console.log(`[SERVER] Saved booking ${newBooking.id} for ${newBooking.name}`);

      let emailResult = { success: false, emailSent: false, error: "Email not attempted" };
      try {
        emailResult = await sendBookingNotification(newBooking);
      } catch (emailErr) {
        console.error("[SERVER] Unexpected email error:", emailErr);
        emailResult = { success: false, emailSent: false, error: emailErr.message };
      }

      return sendJson(res, 201, {
        success: true,
        emailSent: Boolean(emailResult.emailSent),
        adminEmailSent: Boolean(emailResult.adminEmailSent),
        customerEmailSent: Boolean(emailResult.customerEmailSent),
        emailError: emailResult.error || null,
        message: emailResult.emailSent
          ? "Booking confirmed and emails sent to guest & admin."
          : "Booking confirmed and saved, but email notification could not be sent.",
        booking: newBooking,
        email: emailResult,
      });
    } catch (err) {
      console.error("[SERVER] Error processing booking:", err);
      return sendJson(res, 400, { success: false, error: "Invalid booking payload." });
    }
  }

  if (req.method === "PUT" && pathname.startsWith("/api/bookings/")) {
    const bookingId = decodeURIComponent(pathname.replace("/api/bookings/", ""));
    try {
      const body = await parseRequestBody(req);
      const nextStatus = body.status;
      if (!nextStatus) {
        return sendJson(res, 400, { success: false, error: "Status is required." });
      }
      // Only admin can set non-Cancelled statuses
      if (nextStatus !== "Cancelled" && !verifyAdminToken(req)) {
        return sendJson(res, 401, { success: false, error: "Unauthorized. Admin login required." });
      }

      const records = getRecords();
      const idx = records.bookings.findIndex((b) => String(b.id) === bookingId);
      if (idx === -1) {
        return sendJson(res, 404, { success: false, error: "Booking not found." });
      }

      const prevStatus = records.bookings[idx].status;
      records.bookings[idx] = {
        ...records.bookings[idx],
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      };
      saveRecords(records);

      let emailResult = null;
      if (nextStatus === "Cancelled" && prevStatus !== "Cancelled") {
        try {
          emailResult = await sendCancellationNotification(records.bookings[idx]);
        } catch (err) {
          console.error("[SERVER] Cancellation email error:", err);
        }
      }

      return sendJson(res, 200, {
        success: true,
        booking: records.bookings[idx],
        emailSent: emailResult ? Boolean(emailResult.emailSent) : undefined,
      });
    } catch {
      return sendJson(res, 400, { success: false, error: "Invalid update payload." });
    }
  }

  // ==================== ADMIN AUTH ====================
  if (req.method === "POST" && pathname === "/api/admin/login") {
    try {
      const { username, password } = await parseRequestBody(req);
      if (username === ADMIN_USER && password === ADMIN_PASS) {
        const token = createAdminToken(username);
        return sendJson(res, 200, {
          success: true,
          token,
          user: { username },
        });
      }
      return sendJson(res, 401, { success: false, error: "Invalid admin username or password." });
    } catch {
      return sendJson(res, 400, { success: false, error: "Invalid login payload." });
    }
  }

  if (req.method === "GET" && pathname === "/api/admin/verify") {
    const decoded = verifyAdminToken(req);
    if (!decoded) {
      return sendJson(res, 401, { success: false, valid: false });
    }
    return sendJson(res, 200, { success: true, valid: true, user: decoded.user });
  }

  // ==================== CONTACT & VIP ====================
  if (req.method === "POST" && pathname === "/api/contact") {
    try {
      const body = await parseRequestBody(req);
      const name = String(body.name || "").trim();
      const email = String(body.email || "").trim();
      const message = String(body.message || "").trim();
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
        return sendJson(res, 400, {
          success: false,
          error: "Name, valid email, and message are required.",
        });
      }

      const records = getRecords();
      const newContact = {
        id: "MSG-" + Date.now().toString().slice(-6),
        name,
        email,
        phone: String(body.phone || "").trim(),
        subject: String(body.subject || "General Enquiry").trim(),
        message,
        createdAt: new Date().toISOString(),
      };
      records.contacts.unshift(newContact);
      saveRecords(records);

      const emailResult = await sendContactNotification(newContact);
      return sendJson(res, 201, {
        success: true,
        emailSent: Boolean(emailResult.emailSent),
        message: emailResult.emailSent
          ? "Your enquiry has been received and emailed to our concierge."
          : "Your enquiry has been saved. (Email delivery is not configured on the server.)",
        contact: newContact,
      });
    } catch {
      return sendJson(res, 400, { success: false, error: "Invalid contact payload." });
    }
  }

  if (req.method === "POST" && pathname === "/api/vip") {
    try {
      const vipData = await parseRequestBody(req);
      const email = String(vipData.email || "").trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return sendJson(res, 400, { success: false, error: "Valid email is required." });
      }
      const records = getRecords();
      const existing = records.vipMembers.find((m) => m.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        return sendJson(res, 200, {
          success: true,
          message: "You are already a VIP member! Use code VIP10 at checkout.",
          vipMember: existing,
        });
      }
      const newVipMember = {
        id: "VIP-" + Date.now().toString().slice(-6),
        email,
        promoCode: vipData.promoCode || "VIP10",
        joinedAt: new Date().toISOString(),
      };
      records.vipMembers.unshift(newVipMember);
      saveRecords(records);
      return sendJson(res, 201, {
        success: true,
        message: "Welcome to the VIP Club! Use code VIP10 for 10% off.",
        vipMember: newVipMember,
      });
    } catch {
      return sendJson(res, 400, { success: false, error: "Invalid VIP signup payload." });
    }
  }

  // ==================== TEST EMAIL ====================
  if ((req.method === "POST" || req.method === "GET") && pathname === "/api/test-email") {
    const adminEmail = getAdminEmail();
    const sampleBooking = {
      id: "BK-TEST-" + Date.now().toString().slice(-4),
      name: "Test Guest",
      email: adminEmail,
      phone: "9589018011",
      roomType: "Presidential Penthouse",
      checkIn: new Date().toISOString().split("T")[0],
      checkOut: new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0],
      numberOfNights: 2,
      guests: 2,
      addOns: ["Breakfast Package", "Airport Pickup"],
      subtotal: 15000,
      discountAmount: 1500,
      taxes: 1620,
      promoCode: "VIP10",
      totalBill: 15120,
      bookedAt: new Date().toLocaleDateString("en-IN"),
    };

    const emailResult = await sendBookingNotification(sampleBooking);
    return sendJson(res, 200, {
      success: true,
      emailSent: Boolean(emailResult.emailSent),
      adminEmail,
      email: emailResult,
    });
  }

  return sendJson(res, 404, { success: false, error: "Endpoint not found" });
});

server.listen(PORT, () => {
  console.log(`[SERVER] Smart Hotel Backend running on http://localhost:${PORT}`);
  console.log(`[SERVER] Records file: ${DATA_FILE}`);
  console.log(`[SERVER] Admin notifications target: ${getAdminEmail()}`);
});
