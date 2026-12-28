import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch } from "react-icons/fa";
import { API_URL } from "../utils/api";

const MyBooking = () => {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "My Booking | Smart Hotel Management System";
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!code.trim() || !/^[6-9]\d{9}$/.test(phone.trim())) {
      setError("Please enter your Booking ID and a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);
    try {
      const cleanCode = code.trim().toUpperCase();
      const cleanPhone = phone.trim();
      const res = await fetch(
        `${API_URL}/api/bookings/${encodeURIComponent(cleanCode)}?phone=${encodeURIComponent(cleanPhone)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Booking not found.");
        return;
      }
      navigate(`/bill/${encodeURIComponent(cleanCode)}?phone=${encodeURIComponent(cleanPhone)}`);
    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-16 max-w-lg mx-auto px-4 sm:px-6 min-h-[75vh]">
      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-[#a68216]">
          Check Status
        </span>
        <h1 className="font-serif-luxury text-4xl font-bold text-[#0b132b] mt-1">
          My Booking
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          Apni Booking ID aur mobile number se bill dekhein ya booking cancel karein.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-4"
      >
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2.5 rounded-xl">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="mb-code" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Enter Booking ID
          </label>
          <input
            id="mb-code"
            type="text"
            placeholder="Enter Booking ID (e.g. SHM123ABC)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a227]"
          />
        </div>

        <div>
          <label htmlFor="mb-phone" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Enter Mobile Number (10 digits)
          </label>
          <input
            id="mb-phone"
            type="tel"
            maxLength={10}
            placeholder="Enter 10-digit mobile number"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a227]"
          />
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
