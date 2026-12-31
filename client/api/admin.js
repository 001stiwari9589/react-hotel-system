import {
  clearAllBookings,
  deleteBookingByCode,
  listAllBookings,
  listAllContacts,
  updateBookingStatusByCode,
} from "./_lib/db.js";
import { sendConfirmedBookingEmail, sendRejectionEmail } from "./_lib/mailer.js";
import { signBookingAction, verifyBookingAction } from "./_lib/token.js";

function getAdminCreds() {
  return {
    user: process.env.ADMIN_USER || "Satyam admin",
    pass: process.env.ADMIN_PASS || "Satyam admin@123",
  };
}

function isAuthorized(req) {
  const auth = String(req.headers?.authorization || "");
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const { user } = getAdminCreds();
  return verifyBookingAction(user, "admin-session", token);
}

export default async function handler(req, res) {
  try {
    if (req.method === "POST") {
      const { username, password } = req.body || {};
      const { user, pass } = getAdminCreds();
      const norm = (s) => String(s || "").replace(/\s+/g, "").toLowerCase();
      const normPass = (s) => String(s || "").replace(/\s+/g, "");
      if (norm(username) !== norm(user) || normPass(password) !== normPass(pass)) {
        return res.status(401).json({ error: "Invalid username or password." });
      }
      const token = signBookingAction(user, "admin-session");
      return res.status(200).json({ ok: true, token, user });
    }

    if (!isAuthorized(req)) {
      return res.status(401).json({ error: "Unauthorized. Please log in as admin." });
    }

    if (req.method === "GET") {
      const [bookings, contacts] = await Promise.all([listAllBookings(), listAllContacts()]);
      return res.status(200).json({ bookings, contacts });
    }

    if (req.method === "PATCH") {
      const { action, code } = req.body || {};
      const statusMap = {
        confirm: "Confirmed",
        reject: "Rejected",
        cancel: "Cancelled",
      };
      const nextStatus = statusMap[action];
      if (!nextStatus || !code) {
        return res.status(400).json({ error: "Valid action and booking code are required." });
      }

      const updated = await updateBookingStatusByCode(String(code), nextStatus);
      if (!updated) {
        return res.status(404).json({ error: "Booking not found." });
      }

      if (action === "confirm") await sendConfirmedBookingEmail(updated);
      if (action === "reject") await sendRejectionEmail(updated);

      return res.status(200).json({ ok: true, booking: updated });
    }

    if (req.method === "DELETE") {
      const { action, code } = req.body || {};
      if (action === "clear_all") {
        const deleted = await clearAllBookings();
        return res.status(200).json({ ok: true, deleted });
      }
      if (!code) {
        return res.status(400).json({ error: "Booking code is required." });
      }
      const ok = await deleteBookingByCode(String(code));
      return ok
        ? res.status(200).json({ ok: true })
        : res.status(404).json({ error: "Booking not found." });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error("Admin API error:", err);
    return res.status(500).json({ error: "Server error while processing admin request." });
  }
}
