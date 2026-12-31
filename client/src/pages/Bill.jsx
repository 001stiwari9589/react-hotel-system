import { useEffect, useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
import { FaPrint, FaTimesCircle } from "react-icons/fa";
import { API_URL } from "../utils/api";

const Bill = () => {
  const { code } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const phone = searchParams.get("phone") || "";
  const initialBooking = location.state?.booking || null;

  const [booking, setBooking] = useState(initialBooking);
  const [loading, setLoading] = useState(!initialBooking && Boolean(code && phone));
  const [error, setError] = useState(
    !code || !phone ? "Booking code and mobile number are required." : ""
  );
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    document.title = `Invoice ${code || ""} | Smart Hotel Management System`;
    if (!code || !phone) return;

    fetch(`${API_URL}/api/booking?code=${encodeURIComponent(code)}&phone=${encodeURIComponent(phone)}`)
      .then(async (res) => {
        const text = await res.text();
        let data;
        try {
          data = JSON.parse(text);
        } catch {
          throw new Error("Unable to fetch invoice from server.");
        }
        if (!res.ok) throw new Error(data.error || "Booking not found.");
        setBooking(data);
      })
      .catch((err) => {
        if (!initialBooking) setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [code, phone, initialBooking]);

  const handleCancel = async () => {
    setCancelling(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/api/booking-cancel`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to cancel booking.");
        return;
      }
      setBooking(data);
    } catch {
      setError("Cancel request failed.");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="py-12 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[75vh]">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6 no-print">
        <Link to="/my-booking" className="text-sm font-semibold text-[#0b132b] hover:underline">
          ← My Booking
        </Link>
        {booking && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 bg-[#eab308] hover:bg-[#ca8a04] text-[#0b132b] text-sm font-bold px-4 py-2 rounded-full cursor-pointer"
            >
              <FaPrint /> Download Invoice
            </button>
            {booking.status === "Confirmed" && (
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancel}
                className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-2 rounded-full cursor-pointer disabled:opacity-60"
              >
                <FaTimesCircle /> {cancelling ? "Cancelling..." : "Cancel Booking"}
              </button>
            )}
          </div>
        )}
      </div>

      {loading && <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />}

      {!loading && error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm mb-4 no-print">
          {error}
        </div>
      )}

      {!loading && booking && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 printable-area">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-slate-200 pb-5 mb-5">
            <div>
              <h1 className="font-serif-luxury text-2xl font-bold text-[#0b132b]">
                Smart Hotel Management System
              </h1>
              <p className="text-xs text-slate-500">Damoh Naka, Jabalpur, MP • +91 9589018011</p>
            </div>
            <div className="sm:text-right">
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  booking.status === "Cancelled" || booking.status === "Rejected"
                    ? "bg-red-100 text-red-700"
                    : booking.status === "Pending"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {booking.status}
              </span>
              <div className="text-sm font-bold text-[#0b132b] mt-1">Code: {booking.code}</div>
            </div>
          </div>

          {booking.status === "Pending" && (
            <div className="mb-5 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3.5 text-xs sm:text-sm leading-relaxed no-print">
              <strong>Pending Confirmation:</strong> Your booking request has been received. Once our
              hotel team confirms it, you will receive your confirmation email with the PDF invoice.
              For urgent confirmation or any details, please call{" "}
              <a href="tel:9589018011" className="font-bold underline">
                +91 95890 18011
              </a>{" "}
              or{" "}
              <a
                href="https://wa.me/919589018011"
                target="_blank"
                rel="noreferrer"
                className="font-bold underline"
              >
                WhatsApp us
              </a>
              .
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mb-6">
            <div>
              <div className="text-xs font-bold uppercase text-slate-400 mb-1">Guest Details</div>
              <div className="font-semibold text-slate-900">{booking.name}</div>
              <div className="text-slate-600">{booking.email}</div>
              <div className="text-slate-600">Phone: {booking.phone}</div>
            </div>
            <div className="sm:text-right">
              <div className="text-xs font-bold uppercase text-slate-400 mb-1">Stay Details</div>
              <div><strong>Room:</strong> {booking.roomName}</div>
              <div><strong>Check-In:</strong> {booking.checkIn}</div>
              <div><strong>Check-Out:</strong> {booking.checkOut}</div>
              <div><strong>Guests:</strong> {booking.guests} • <strong>Nights:</strong> {booking.nights}</div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 flex items-center justify-between text-lg font-bold text-[#0b132b]">
            <span>Total Bill ({booking.nights} night{booking.nights > 1 ? "s" : ""})</span>
            <span>₹{Number(booking.total).toLocaleString("en-IN")}</span>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
            Thank you for choosing Smart Hotel • 001stiwari9589@gmail.com • 9589018011
          </div>
        </div>
      )}
    </div>
  );
};

export default Bill;
