import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaCalendarAlt, FaSearch, FaUserFriends } from "react-icons/fa";
import { useHotel } from "../context/HotelContext";

const QuickBookingBar = () => {
  const navigate = useNavigate();
  const { showToast } = useHotel();

  const [today] = useState(() => new Date().toISOString().split("T")[0]);
  const [checkIn, setCheckIn] = useState(() => new Date().toISOString().split("T")[0]);
  const [checkOut, setCheckOut] = useState(
    () => new Date(Date.now() + 86400000).toISOString().split("T")[0]
  );
  const [guests, setGuests] = useState(2);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!checkIn || !checkOut || new Date(checkOut) <= new Date(checkIn)) {
      showToast("Check-out date must be after check-in date.", "warning");
      return;
    }
    const params = new URLSearchParams({
      checkIn,
      checkOut,
      guests: String(guests),
    });
    navigate(`/rooms?${params.toString()}`);
  };

  return (
    <div className="container position-relative" style={{ marginTop: "-56px", zIndex: 10 }}>
      <div className="luxury-card p-4 bg-white">
        <form onSubmit={handleSearch} className="row g-3 align-items-end">
          <div className="col-md-3 col-sm-6">
            <label htmlFor="qb-checkin" className="form-label small fw-semibold text-muted mb-1">
              <FaCalendarAlt className="text-gold me-1" /> Check-In
            </label>
            <input
              id="qb-checkin"
              type="date"
              min={today}
              className="form-control"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              required
            />
          </div>

          <div className="col-md-3 col-sm-6">
            <label htmlFor="qb-checkout" className="form-label small fw-semibold text-muted mb-1">
              <FaCalendarAlt className="text-gold me-1" /> Check-Out
            </label>
            <input
              id="qb-checkout"
              type="date"
              min={checkIn || today}
              className="form-control"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              required
            />
          </div>

          <div className="col-md-3 col-sm-6">
            <label htmlFor="qb-guests" className="form-label small fw-semibold text-muted mb-1">
              <FaUserFriends className="text-gold me-1" /> Guests
            </label>
            <select
              id="qb-guests"
              className="form-select"
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5].map((num) => (
                <option key={num} value={num}>
                  {num} {num === 1 ? "Guest" : "Guests"}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-3 col-sm-6">
            <button type="submit" className="btn btn-gold w-100 py-2 d-flex align-items-center justify-content-center gap-2">
              <FaSearch />
              <span>Search Suites</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuickBookingBar;
