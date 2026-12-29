import { saveContactRecord } from "./_lib/db.js";
import { sendContactEmail } from "./_lib/mailer.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { name, phone, email, subject, message } = req.body || {};
  if (!name?.trim() || !/^[a-zA-Z]{2,}(?:\s+[a-zA-Z]+)*$/.test(name.trim())) {
    return res.status(400).json({ error: "Please enter a valid name (letters only)." });
  }
  const cleanPhone = String(phone || "").trim();
  if (!/^[6-9]\d{9}$/.test(cleanPhone) || /^(\d)\1{9}$/.test(cleanPhone)) {
    return res.status(400).json({ error: "Please enter a valid 10-digit mobile number." });
  }
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (cleanEmail && !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(cleanEmail)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (!message?.trim() || message.trim().length < 5) {
    return res.status(400).json({ error: "Please enter your message." });
  }

  const entry = {
    name: name.trim(),
    phone: String(phone).trim(),
    email: String(email || "").trim(),
    subject: String(subject || "General Enquiry").trim(),
    message: message.trim(),
  };

  await saveContactRecord(entry);
  await sendContactEmail(entry);
  return res.status(201).json({ ok: true });
}
