// Promo code utility functions for discounts & management

const DEFAULT_PROMO_CODES = [
  {
    code: "WELCOME10",
    type: "percent",
    value: 10,
    description: "10% off on your stay",
  },
  {
    code: "VIP10",
    type: "percent",
    value: 10,
    description: "10% off VIP Club member discount",
  },
  {
    code: "LUXURY20",
    type: "percent",
    value: 20,
    description: "20% off luxury bookings",
  },
  {
    code: "SAVE500",
    type: "fixed",
    value: 500,
    description: "Flat ₹500 discount",
  },
  {
    code: "ROYAL15",
    type: "percent",
    value: 15,
    description: "15% off Royal & Suite rooms",
  },
];

export const getPromoCodes = () => {
  const saved = localStorage.getItem("hotelPromoCodes");
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
      return DEFAULT_PROMO_CODES;
    }
  }
  localStorage.setItem("hotelPromoCodes", JSON.stringify(DEFAULT_PROMO_CODES));
  return DEFAULT_PROMO_CODES;
};

export const validatePromoCode = (inputCode) => {
  if (!inputCode || !inputCode.trim()) {
    return { valid: false, message: "Please enter a promo code." };
  }
  const cleanCode = inputCode.trim().toUpperCase();
  const codes = getPromoCodes();
  const found = codes.find((c) => c.code.toUpperCase() === cleanCode);

  if (!found) {
    return { valid: false, message: "Invalid or expired promo code." };
  }
  return { valid: true, promo: found, message: `Applied! ${found.description}` };
};

export const calculateDiscount = (totalAmountInINR, promo) => {
  if (!promo) return 0;
  if (promo.type === "percent") {
    return Math.round((totalAmountInINR * promo.value) / 100);
  }
  if (promo.type === "fixed") {
    return Math.min(totalAmountInINR, promo.value);
  }
  return 0;
};
