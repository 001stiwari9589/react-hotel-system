import { saveContactRecord } from "./_lib/db.js";
import { sendContactEmail } from "./_lib/mailer.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { name, phone, email, subject, message } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ error: "Please enter your name." });
  if (!/^[6-9]\d{9}$/.test(String(phone || "").trim())) {
    return res.status(400).json({ error: "Please enter a valid 10-digit mobile number." });
  }
  if (email?.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (!message?.trim()) return res.status(400).json({ error: "Please enter your message." });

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
