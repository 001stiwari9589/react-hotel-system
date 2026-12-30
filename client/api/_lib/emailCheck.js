import dns from "node:dns/promises";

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

export async function verifyRealEmail(email) {
  const clean = String(email || "").trim().toLowerCase();
  if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(clean)) {
    return { valid: false, error: "Please enter a valid email address." };
  }

  const [localPart, domainPart] = clean.split("@");
  if (
    BLOCKED_DOMAINS.has(domainPart) ||
    /^(test|fake|dummy|asdf|qwerty|123456)$/i.test(localPart || "")
  ) {
    return { valid: false, error: "Dummy or temporary email addresses are not allowed." };
  }

  try {
    const mx = await Promise.race([
      dns.resolveMx(domainPart),
      new Promise((_, reject) => setTimeout(() => reject(new Error("DNS timeout")), 2500)),
    ]);
    if (!Array.isArray(mx) || mx.length === 0) {
      return { valid: false, error: "Please enter a real email address (domain cannot receive emails)." };
    }
  } catch (err) {
    if (err.message !== "DNS timeout") {
      return { valid: false, error: "Please enter a real email address (domain does not exist)." };
    }
  }

  return { valid: true, email: clean };
}
