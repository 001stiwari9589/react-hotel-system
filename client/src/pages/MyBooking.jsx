import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch } from "react-icons/fa";
import { API_URL } from "../utils/api";
import { sanitizeBookingCode, sanitizePhone, validatePhone } from "../utils/validation";

const MyBooking = () => {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    document.title = "My Booking | Smart Hotel Management System";
  }, []);

  const clearFieldError = (key) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const errors = {};
    const cleanCode = sanitizeBookingCode(code);
    const cleanPhone = sanitizePhone(phone);

    if (!cleanCode || cleanCode.length < 4) {
      errors.code = "Please enter a valid Booking ID (e.g. SHMY7ITJ3F).";
    }
    const phoneErr = validatePhone(cleanPhone);
    if (phoneErr) errors.phone = phoneErr;

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      const res = await fetch(
        `${API_URL}/api/booking?code=${encodeURIComponent(cleanCode)}&phone=${encodeURIComponent(cleanPhone)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Booking not found.");
        return;
      }
      navigate(`/bill/${encodeURIComponent(cleanCode)}?phone=${encodeURIComponent(cleanPhone)}`, {
        state: { booking: data },
      });
    } catch {
      setServerError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const inputBorder = (key) =>
    fieldErrors[key]
      ? "border-red-500 focus:ring-red-400 bg-red-50/30"
      : "border-slate-300 focus:ring-[#c9a227]";

  return (
    <div className="py-12 sm:py-16 max-w-lg mx-auto px-4 sm:px-6 min-h-[75vh]">
      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-[#a68216]">
          Check Status
        </span>
        <h1 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#0b132b] mt-1">
          My Booking
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          View your digital invoice or cancel your booking using your Booking ID and mobile number.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-4"
      >
        {serverError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2.5 rounded-xl">
            {serverError}
          </div>
        )}

        <div>
          <label htmlFor="mb-code" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Enter Booking ID *
          </label>
          <input
            id="mb-code"
            type="text"
            placeholder="e.g. SHMY7ITJ3F"
            value={code}
            onChange={(e) => {
              setCode(sanitizeBookingCode(e.target.value));
              clearFieldError("code");
            }}
            className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${inputBorder("code")}`}
          />
          {fieldErrors.code && (
            <p className="text-xs text-red-600 font-medium mt-1">{fieldErrors.code}</p>
          )}
        </div>

        <div>
          <label htmlFor="mb-phone" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Enter Mobile Number (10 digits) *
          </label>
          <input
            id="mb-phone"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="10-digit mobile number"
            value={phone}
            onChange={(e) => {
              setPhone(sanitizePhone(e.target.value));
              clearFieldError("phone");
            }}
            className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${inputBorder("phone")}`}
          />
          {fieldErrors.phone && (
            <p className="text-xs text-red-600 font-medium mt-1">{fieldErrors.phone}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#eab308] hover:bg-[#ca8a04] text-[#0b132b] font-bold py-3 rounded-full inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
        >
          <FaSearch /> {loading ? "Searching..." : "Find Booking"}
        </button>
      </form>
    </div>
  );
};

export default MyBooking;
