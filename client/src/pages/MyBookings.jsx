import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaCalendarAlt, FaFileInvoice, FaSearch, FaTimesCircle } from "react-icons/fa";
import { useHotel } from "../context/HotelContext";
import { apiGet, apiPut } from "../utils/api";

const MyBookings = () => {
  const { formatPrice, showToast } = useHotel();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [cancellingId, setCancellingId] = useState("");

  useEffect(() => {
    document.title = "My Bookings | Smart Hotel & Suites";
    let active = true;
    apiGet("/api/bookings")
      .then((data) => {
        if (active && Array.isArray(data.bookings)) {
          setBookings(data.bookings);
          localStorage.setItem("hotelBookings", JSON.stringify(data.bookings));
        }
      })
      .catch(() => {
        if (!active) return;
        try {
          const cached = JSON.parse(localStorage.getItem("hotelBookings") || "[]");
          setBookings(Array.isArray(cached) ? cached : []);
        } catch {
          setBookings([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCancel = async (booking) => {
    if (!window.confirm(`Cancel reservation ${booking.id} for ${booking.roomType}?`)) return;
    setCancellingId(booking.id);
    try {
      const res = await apiPut(`/api/bookings/${booking.id}`, { status: "Cancelled" });
      setBookings((prev) =>
        prev.map((b) => (b.id === booking.id ? { ...b, status: "Cancelled" } : b))
      );
      showToast(
        res.emailSent
          ? `Booking ${booking.id} cancelled and confirmation email sent.`
          : `Booking ${booking.id} cancelled.`,
        "info"
      );
    } catch (err) {
      showToast(err.message || "Could not cancel booking.", "danger");
    } finally {
      setCancellingId("");
    }
  };

  const filtered = useMemo(() => {
    if (!query.trim()) return bookings;
    const q = query.trim().toLowerCase();
    return bookings.filter(
      (b) =>
        (b.id || "").toLowerCase().includes(q) ||
        (b.name || "").toLowerCase().includes(q) ||
        (b.email || "").toLowerCase().includes(q) ||
        (b.roomType || "").toLowerCase().includes(q)
    );
  }, [bookings, query]);

  const badgeClass = (status) => {
    if (status === "Cancelled") return "bg-danger-subtle text-danger";
    if (status === "Checked-In") return "bg-primary-subtle text-primary";
    if (status === "Completed") return "bg-secondary-subtle text-secondary";
    return "bg-success-subtle text-success";
  };

  return (
    <div style={{ paddingTop: "96px" }} className="pb-5 bg-ivory min-vh-100">
      <div className="container py-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
          <div>
            <span className="section-eyebrow">Reservations</span>
            <h1 className="display-6 fw-bold text-dark mb-1">My Bookings</h1>
            <p className="text-muted small mb-0">
              View your reservation details, download invoices, or manage cancellations.
            </p>
          </div>
          <div className="input-group" style={{ maxWidth: "320px" }}>
            <span className="input-group-text bg-white">
              <FaSearch className="text-muted" />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search by ID, name, or email..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="luxury-card p-5 text-center">
            <div className="spinner-border text-warning mb-2" role="status" />
            <p className="text-muted small mb-0">Loading reservations...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="luxury-card p-5 text-center">
            <FaCalendarAlt className="text-gold mb-3" size={32} />
            <h5 className="font-serif-luxury fw-bold mb-2">No Reservations Found</h5>
            <p className="text-muted small mb-4">
              {query ? "No bookings match your search query." : "You haven't made any bookings yet."}
            </p>
            <Link to="/rooms" className="btn btn-gold">
              Browse Rooms &amp; Suites
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            {filtered.map((booking) => (
              <div key={booking.id} className="col-lg-6">
                <div className="luxury-card p-4 h-100 d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-3 pb-3 border-bottom">
                    <div>
                      <span className="small text-muted d-block">Booking ID: {booking.id}</span>
                      <h5 className="font-serif-luxury fw-bold text-dark mb-0">{booking.roomType}</h5>
                    </div>
                    <span className={`badge rounded-pill px-3 py-2 ${badgeClass(booking.status)}`}>
                      {booking.status || "Confirmed"}
                    </span>
                  </div>

                  <div className="row g-2 small text-muted mb-3">
                    <div className="col-sm-6">
                      <strong className="text-dark">Guest:</strong> {booking.name}
                    </div>
                    <div className="col-sm-6">
                      <strong className="text-dark">Guests:</strong> {booking.guests || 1}
                    </div>
                    <div className="col-sm-6">
                      <strong className="text-dark">Check-In:</strong> {booking.checkIn}
                    </div>
                    <div className="col-sm-6">
                      <strong className="text-dark">Check-Out:</strong> {booking.checkOut}
                    </div>
                    {booking.addOns?.length > 0 && (
                      <div className="col-12">
                        <strong className="text-dark">Add-Ons:</strong> {booking.addOns.join(", ")}
                      </div>
                    )}
                  </div>

                  <div className="mt-auto pt-3 border-top d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <div>
                      <span className="small text-muted d-block">Total Bill</span>
                      <span className="fs-5 fw-bold text-dark">{formatPrice(booking.totalBill)}</span>
                    </div>
                    <div className="d-flex gap-2">
                      <Link
                        to="/bill"
                        state={booking}
                        className="btn btn-outline-navy btn-sm d-inline-flex align-items-center gap-1"
                      >
                        <FaFileInvoice /> View Bill
                      </Link>
                      {booking.status !== "Cancelled" && booking.status !== "Completed" && (
                        <button
                          type="button"
                          disabled={cancellingId === booking.id}
                          onClick={() => handleCancel(booking)}
                          className="btn btn-outline-danger btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-1"
                        >
                          <FaTimesCircle />
                          {cancellingId === booking.id ? "Cancelling..." : "Cancel"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
