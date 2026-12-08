const fs = require("fs");
const path = require("path");
const nodemailer = require("nodemailer");

const EMAIL_PREVIEW_DIR = path.join(__dirname, "..", "emails");

const getOwnerEmail = () => process.env.OWNER_EMAIL || "001stiwari9589@gmail.com";

const createTransporter = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass || pass === "your_16_char_gmail_app_password") {
    return null;
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
};

const savePreviewEmail = (tag, to, subject, html) => {
  try {
    if (!fs.existsSync(EMAIL_PREVIEW_DIR)) {
      fs.mkdirSync(EMAIL_PREVIEW_DIR, { recursive: true });
    }
    const safeTag = tag.replace(/[^a-zA-Z0-9_-]/g, "_");
    const filename = `${Date.now()}-${safeTag}.html`;
    const filePath = path.join(EMAIL_PREVIEW_DIR, filename);
    const banner = `<!-- To: ${to} | Subject: ${subject} -->\n`;
    fs.writeFileSync(filePath, banner + html, "utf8");
    return filePath;
  } catch (err) {
    console.error("Failed to save email preview:", err.message);
    return null;
  }
};

/**
 * Sends an email via Gmail SMTP when configured; never throws/crashes the API.
 */
const sendEmailSafe = async ({ to, subject, html, tag = "notification" }) => {
  const transporter = createTransporter();

  if (!transporter) {
    const previewPath = savePreviewEmail(tag, to, subject, html);
    console.log(`[Email Preview Mode] To: ${to} | Subject: "${subject}" | Saved: ${previewPath}`);
    return { sent: false, mode: "preview", previewPath };
  }

  try {
    const info = await transporter.sendMail({
      from: `"Aurelia Grand Hotel" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`[Email Sent] To: ${to} | Subject: "${subject}" | MessageId: ${info.messageId}`);
    return { sent: true, mode: "smtp", messageId: info.messageId };
  } catch (error) {
    console.error(`[Email Error] Failed sending to ${to}:`, error.message);
    const previewPath = savePreviewEmail(tag, to, subject, html);
    return { sent: false, mode: "error-fallback", error: error.message, previewPath };
  }
};

module.exports = { sendEmailSafe, getOwnerEmail };
