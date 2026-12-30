const BLOCKED_DOMAINS = new Set([
  "test.com",
  "example.com",
  "fake.com",
  "traino.com",
  "abc.com",
  "xyz.com",
  "mailinator.com",
  "tempmail.com",
  "yopmail.com",
  "10minutemail.com",
  "guerrillamail.com",
]);

export const sanitizeName = (val) =>
  String(val || "").replace(/[^a-zA-Z\s]/g, "").replace(/\s{2,}/g, " ");

export const sanitizePhone = (val) =>
  String(val || "").replace(/\D/g, "").slice(0, 10);

export const sanitizeEmail = (val) =>
  String(val || "").replace(/\s/g, "");

export const sanitizeBookingCode = (val) =>
  String(val || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20);

export function validateName(val) {
  const clean = String(val || "").trim();
  if (!clean) return "Please enter your full name.";
  if (!/^[a-zA-Z]{2,}(?:\s+[a-zA-Z]+)*$/.test(clean)) {
    return "Enter a valid name using letters only (min 2 characters).";
  }
  return "";
}

export function validatePhone(val) {
  const clean = String(val || "").trim();
  if (!clean) return "Please enter your 10-digit mobile number.";
  if (!/^[6-9]\d{9}$/.test(clean)) {
    return "Enter a valid 10-digit Indian mobile number (starts with 6-9).";
  }
  if (/^(\d)\1{9}$/.test(clean)) {
    return "Please enter a genuine mobile number.";
  }
  return "";
}

export function validateEmail(val, { required = true } = {}) {
  const clean = String(val || "").trim().toLowerCase();
  if (!clean) return required ? "Please enter your email address." : "";
  if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(clean)) {
    return "Enter a valid email address (e.g. yourname@gmail.com).";
  }
  const [local, domain] = clean.split("@");
  if (
    BLOCKED_DOMAINS.has(domain) ||
    /^(test|fake|dummy|asdf|qwerty|123456)$/i.test(local)
  ) {
    return "Please enter a real email address (dummy or temporary emails are not allowed).";
  }
  return "";
}
