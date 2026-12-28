import crypto from "node:crypto";

function getSecret() {
  return process.env.ACTION_SECRET || process.env.EMAIL_PASS || "smarthotel-action-secret";
}

export function signBookingAction(code, action) {
  return crypto
    .createHmac("sha256", getSecret())
    .update(`${code}:${action}`)
    .digest("hex");
}

export function verifyBookingAction(code, action, token) {
  if (!code || !action || !token) return false;
  const expected = signBookingAction(code, action);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(String(token), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
