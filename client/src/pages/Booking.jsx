import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaArrowRight,
  FaCheckCircle,
  FaEnvelope,
  FaExclamationTriangle,
  FaFileInvoice,
  FaTag,
} from "react-icons/fa";
import { useHotel } from "../context/HotelContext";
import { apiPost } from "../utils/api";
import { calculateDiscount, validatePromoCode } from "../utils/promoCodes";

const ADDONS = [
  { id: "breakfast", label: "Breakfast Package", price: 500, perNight: true },
  { id: "pickup", label: "Airport Pickup", price: 1200, perNight: false },
  { id: "extrabed", label: "Extra Bed", price: 800, perNight: true },
  { id: "latecheckout", label: "Late Check-Out (4 PM)", price: 700, perNight: false },
];

const STEPS = [
  { num: 1, label: "Dates & Guests" },
  { num: 2, label: "Guest Details" },
  { num: 3, label: "Add-ons & Promo" },
  { num: 4, label: "Summary" },
];

const Booking = () => {
  const { rooms, formatPrice, showToast } = useHotel();
  const [searchParams] = useSearchParams();

  const [today] = useState(() => new Date().toISOString().split("T")[0]);

  const [step, setStep] = useState(1);
  const [roomType, setRoomType] = useState(searchParams.get("room") || "");
  const [checkIn, setCheckIn] = useState(
    () => searchParams.get("checkIn") || new Date().toISOString().split("T")[0]
  );
  const [checkOut, setCheckOut] = useState(
    () => searchParams.get("checkOut") || new Date(Date.now() + 86400000).toISOString().split("T")[0]
  );
  const [guests, setGuests] = useState(Number(searchParams.get("guests") || 2));

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");

  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [promoInput, setPromoInput] = useState(searchParams.get("promo") || "");
  const [appliedPromo, setAppliedPromo] = useState(() => {
    const p = searchParams.get("promo");
    if (!p) return null;
    const res = validatePromoCode(p);
    return res.valid ? res.promo : null;
  });
  const [promoMsg, setPromoMsg] = useState(() => {
    const p = searchParams.get("promo");
    if (!p) return "";
    const res = validatePromoCode(p);
    return res.valid ? res.message : "";
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    document.title = "Book Your Stay | Smart Hotel & Suites";
  }, []);

  const activeRoomType = roomType || rooms[0]?.name || "";

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.name === activeRoomType) || rooms[0] || { name: "AC Deluxe Room", price: 2500, capacity: 2 },
    [rooms, activeRoomType]
  );

  const numberOfNights = useMemo(() => {
    const ci = new Date(checkIn);
    const co = new Date(checkOut);
    if (Number.isNaN(ci.getTime()) || Number.isNaN(co.getTime()) || co <= ci) return 0;
    return Math.round((co - ci) / 86400000);
  }, [checkIn, checkOut]);

  const pricing = useMemo(() => {
    const nights = Math.max(1, numberOfNights);
    const roomSubtotal = (selectedRoom.price || 0) * nights;
    const addOnsTotal = selectedAddOns.reduce((sum, label) => {
      const addon = ADDONS.find((a) => a.label === label);
      if (!addon) return sum;
      return sum + (addon.perNight ? addon.price * nights : addon.price);
    }, 0);
    const subtotal = roomSubtotal + addOnsTotal;
    const discountAmount = calculateDiscount(subtotal, appliedPromo);
    const taxable = Math.max(0, subtotal - discountAmount);
    const taxes = Math.round(taxable * 0.12);
    const totalBill = taxable + taxes;
    return { nights, roomSubtotal, addOnsTotal, subtotal, discountAmount, taxes, totalBill };
  }, [selectedRoom, numberOfNights, selectedAddOns, appliedPromo]);

  const validateStep = (targetStep) => {
    const nextErrors = {};
    if (targetStep === 1) {
      if (!activeRoomType) nextErrors.roomType = "Please select a room.";
      if (!checkIn) nextErrors.checkIn = "Check-in date is required.";
      if (!checkOut) nextErrors.checkOut = "Check-out date is required.";
      if (checkIn && checkOut && new Date(checkOut) <= new Date(checkIn)) {
        nextErrors.checkOut = "Check-out must be after check-in.";
      }
      const maxCap = selectedRoom.capacity || 2;
      if (guests < 1 || guests > maxCap) {
        nextErrors.guests = `Guests must be between 1 and ${maxCap} for ${selectedRoom.name}.`;
      }
    }
    if (targetStep === 2) {
      if (!name.trim()) nextErrors.name = "Full name is required.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        nextErrors.email = "Please enter a valid email address.";
      }
      const digits = phone.replace(/\D/g, "");
      if (digits.length !== 10) {
        nextErrors.phone = "Please enter a valid 10-digit phone number.";
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(4, s + 1));
    }
  };

  const handleApplyPromo = () => {
    const res = validatePromoCode(promoInput);
    if (res.valid) {
      setAppliedPromo(res.promo);
      setPromoMsg(res.message);
      showToast(res.message, "success");
    } else {
      setAppliedPromo(null);
      setPromoMsg(res.message);
      showToast(res.message, "warning");
    }
  };

  const toggleAddOn = (label) => {
    setSelectedAddOns((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleConfirmBooking = async () => {
    if (!validateStep(1) || !validateStep(2)) {
      setStep(1);
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.replace(/\D/g, ""),
        roomType: selectedRoom.name,
        checkIn,
        checkOut,
        guests,
        numberOfNights: pricing.nights,
        addOns: selectedAddOns,
        specialRequests: specialRequests.trim(),
        subtotal: pricing.subtotal,
        discountAmount: pricing.discountAmount,
        taxes: pricing.taxes,
        promoCode: appliedPromo ? appliedPromo.code : null,
        totalBill: pricing.totalBill,
      };

      const res = await apiPost("/api/booking", payload);
      const savedBooking = res.booking;

      // Cache locally for offline resilience
      try {
        const existing = JSON.parse(localStorage.getItem("hotelBookings") || "[]");
        localStorage.setItem("hotelBookings", JSON.stringify([savedBooking, ...existing]));
      } catch {
        // Ignore storage quota errors
      }

      setConfirmation({
        booking: savedBooking,
        emailSent: Boolean(res.emailSent),
        emailError: res.emailError || null,
      });

      if (res.emailSent) {
        showToast(`Booking ${savedBooking.id} confirmed! Confirmation email sent.`, "success");
      } else {
        showToast(`Booking ${savedBooking.id} saved! Email delivery warning.`, "warning");
      }
    } catch (err) {
      showToast(err.message || "Could not complete booking.", "danger");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    const { booking, emailSent, emailError } = confirmation;
    return (
      <div style={{ paddingTop: "96px" }} className="pb-5 bg-ivory min-vh-100">
        <div className="container py-4" style={{ maxWidth: "720px" }}>
          <div className="luxury-card p-4 p-md-5 text-center fade-in-up">
            <div
              className="d-inline-flex align-items-center justify-content-center rounded-circle bg-success bg-opacity-10 text-success mb-3"
              style={{ width: "72px", height: "72px" }}
            >
              <FaCheckCircle size={36} />
            </div>
            <h2 className="font-serif-luxury fw-bold text-dark mb-2">Reservation Confirmed!</h2>
            <p className="text-muted mb-3">
              Thank you, <strong>{booking.name}</strong>. Your stay at Smart Hotel &amp; Suites is booked.
            </p>

            <div className="d-inline-block px-4 py-2 rounded-pill bg-navy text-gold fw-bold mb-4">
              Booking ID: {booking.id}
            </div>

            {emailSent ? (
              <div className="alert alert-success d-flex align-items-center justify-content-center gap-2 small mb-4">
                <FaEnvelope />
                <span>
                  Confirmation email sent to <strong>{booking.email}</strong> and hotel admin.
                </span>
              </div>
            ) : (
              <div className="alert alert-warning d-flex align-items-start gap-2 text-start small mb-4">
                <FaExclamationTriangle className="mt-1 flex-shrink-0" />
                <div>
                  <strong>Booking saved, but email could not be sent.</strong>
                  <div className="text-muted mt-1">
                    {emailError || "Gmail SMTP credentials are not configured on the server."}
                  </div>
                </div>
              </div>
            )}

            <div className="bg-ivory rounded-4 p-4 text-start mb-4 small">
              <div className="row g-2">
                <div className="col-sm-6">
                  <strong>Room:</strong> {booking.roomType}
                </div>
                <div className="col-sm-6">
                  <strong>Guests:</strong> {booking.guests}
                </div>
                <div className="col-sm-6">
                  <strong>Check-In:</strong> {booking.checkIn}
                </div>
                <div className="col-sm-6">
                  <strong>Check-Out:</strong> {booking.checkOut}
                </div>
                <div className="col-12 border-top pt-2 mt-2 d-flex justify-content-between fs-6">
                  <strong>Total Paid / Due:</strong>
                  <strong className="text-dark">{formatPrice(booking.totalBill)}</strong>
                </div>
              </div>
            </div>

            <div className="d-flex flex-wrap justify-content-center gap-3">
              <Link to="/bill" state={booking} className="btn btn-gold d-inline-flex align-items-center gap-2">
                <FaFileInvoice /> View Invoice / Bill
              </Link>
              <Link to="/my-bookings" className="btn btn-outline-navy">
                View My Bookings
              </Link>
              <button
                type="button"
                className="btn btn-outline-secondary rounded-pill px-4"
                onClick={() => {
                  setConfirmation(null);
                  setStep(1);
                }}
              >
                Book Another Room
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: "96px" }} className="pb-5 bg-ivory min-vh-100">
      <div className="container py-4">
        <div className="text-center mb-4">
          <span className="section-eyebrow">Instant Reservation</span>
          <h1 className="display-6 fw-bold text-dark mb-1">Book Your Luxury Stay</h1>
          <p className="text-muted small mb-0">
            Complete the four simple steps below for instant confirmation.
          </p>
        </div>

        {/* Step Progress Indicator */}
        <div className="d-flex justify-content-center flex-wrap gap-2 mb-4">
          {STEPS.map((s) => (
            <button
              key={s.num}
              type="button"
              disabled={s.num > step}
              onClick={() => s.num < step && setStep(s.num)}
              className={`btn btn-sm rounded-pill px-3 py-2 fw-semibold ${
                step === s.num
                  ? "btn-gold"
                  : step > s.num
                  ? "btn-navy"
                  : "btn-outline-secondary"
              }`}
            >
              {s.num}. {s.label}
            </button>
          ))}
        </div>

        <div className="row g-4 align-items-start">
          {/* Left Form Column */}
          <div className="col-lg-8">
            <div className="luxury-card p-4 p-md-5">
              {step === 1 && (
                <div>
                  <h4 className="font-serif-luxury fw-bold mb-4">1. Dates &amp; Guests</h4>
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label fw-semibold small">Select Room / Suite</label>
                      <select
                        className={`form-select ${errors.roomType ? "is-invalid" : ""}`}
                        value={activeRoomType}
                        onChange={(e) => setRoomType(e.target.value)}
                      >
                        {rooms.map((r) => (
                          <option key={r.id} value={r.name}>
                            {r.name} — {formatPrice(r.price)} / night (Max {r.capacity || 2} Guests)
                          </option>
                        ))}
                      </select>
                      {errors.roomType && <div className="invalid-feedback">{errors.roomType}</div>}
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold small">Check-In Date</label>
                      <input
                        type="date"
                        min={today}
                        className={`form-control ${errors.checkIn ? "is-invalid" : ""}`}
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                      />
                      {errors.checkIn && <div className="invalid-feedback">{errors.checkIn}</div>}
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold small">Check-Out Date</label>
                      <input
                        type="date"
                        min={checkIn || today}
                        className={`form-control ${errors.checkOut ? "is-invalid" : ""}`}
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                      />
                      {errors.checkOut && <div className="invalid-feedback">{errors.checkOut}</div>}
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold small">
                        Guests (Max {selectedRoom.capacity || 2})
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={selectedRoom.capacity || 5}
                        className={`form-control ${errors.guests ? "is-invalid" : ""}`}
                        value={guests}
                        onChange={(e) => setGuests(Number(e.target.value))}
                      />
                      {errors.guests && <div className="invalid-feedback">{errors.guests}</div>}
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h4 className="font-serif-luxury fw-bold mb-4">2. Guest Details</h4>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">Full Name</label>
                      <input
                        type="text"
                        className={`form-control ${errors.name ? "is-invalid" : ""}`}
                        placeholder="e.g. Aarav Sharma"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                      {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">Email Address</label>
                      <input
                        type="email"
                        className={`form-control ${errors.email ? "is-invalid" : ""}`}
                        placeholder="guest@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                      {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">10-Digit Phone Number</label>
                      <input
                        type="tel"
                        className={`form-control ${errors.phone ? "is-invalid" : ""}`}
                        placeholder="9876543210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                      {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold small">Special Requests (Optional)</label>
                      <textarea
                        rows="3"
                        className="form-control"
                        placeholder="High floor, early check-in, vegetarian breakfast..."
                        value={specialRequests}
                        onChange={(e) => setSpecialRequests(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h4 className="font-serif-luxury fw-bold mb-4">3. Add-Ons &amp; Promo Code</h4>
                  <div className="row g-3 mb-4">
                    {ADDONS.map((addon) => {
                      const checked = selectedAddOns.includes(addon.label);
                      return (
                        <div key={addon.id} className="col-md-6">
                          <label
                            className={`d-flex justify-content-between align-items-center p-3 rounded-3 border cursor-pointer ${
                              checked ? "border-warning bg-ivory" : "border-light-subtle"
                            }`}
                            style={{ cursor: "pointer" }}
                          >
                            <div className="form-check mb-0">
                              <input
                                type="checkbox"
                                className="form-check-input"
                                checked={checked}
                                onChange={() => toggleAddOn(addon.label)}
                              />
                              <span className="form-check-label fw-semibold small ms-1">
                                {addon.label}
                              </span>
                            </div>
                            <span className="small fw-bold text-dark">
                              +{formatPrice(addon.price)}
                              {addon.perNight ? "/night" : ""}
                            </span>
                          </label>
                        </div>
                      );
                    })}
                  </div>

                  <label className="form-label fw-semibold small">
                    <FaTag className="text-gold me-1" /> Promo Code (Try: WELCOME10, LUXURY20, VIP10)
                  </label>
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control text-uppercase"
                      placeholder="Enter promo code"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                    />
                    <button type="button" className="btn btn-navy" onClick={handleApplyPromo}>
                      Apply
                    </button>
                  </div>
                  {promoMsg && (
                    <div className={`small mt-2 ${appliedPromo ? "text-success" : "text-danger"}`}>
                      {promoMsg}
                    </div>
                  )}
                </div>
              )}

              {step === 4 && (
                <div>
                  <h4 className="font-serif-luxury fw-bold mb-4">4. Review &amp; Confirm</h4>
                  <div className="bg-ivory rounded-4 p-4 small d-flex flex-column gap-2 mb-3">
                    <div className="d-flex justify-content-between">
                      <span className="text-muted">Guest Name</span>
                      <strong>{name}</strong>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-muted">Email</span>
                      <strong>{email}</strong>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-muted">Phone</span>
                      <strong>{phone}</strong>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-muted">Suite</span>
                      <strong>{selectedRoom.name}</strong>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-muted">Stay Dates</span>
                      <strong>
                        {checkIn} → {checkOut} ({pricing.nights} nights)
                      </strong>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-muted">Guests</span>
                      <strong>{guests}</strong>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-muted">Add-Ons</span>
                      <strong>{selectedAddOns.length > 0 ? selectedAddOns.join(", ") : "None"}</strong>
                    </div>
                  </div>
                  <p className="small text-muted mb-0">
                    By confirming, you agree to standard check-in (2:00 PM) and check-out (11:00 AM) policies.
                  </p>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top">
                {step > 1 ? (
                  <button
                    type="button"
                    className="btn btn-outline-navy d-inline-flex align-items-center gap-2"
                    onClick={() => setStep((s) => s - 1)}
                    disabled={submitting}
                  >
                    <FaArrowLeft /> Back
                  </button>
                ) : (
                  <div />
                )}

                {step < 4 ? (
                  <button
                    type="button"
                    className="btn btn-gold d-inline-flex align-items-center gap-2"
                    onClick={handleNext}
                  >
                    Continue <FaArrowRight />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-gold px-4 d-inline-flex align-items-center gap-2"
                    onClick={handleConfirmBooking}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm" role="status" />
                        Confirming...
                      </>
                    ) : (
                      <>
                        <FaCheckCircle /> Confirm Reservation
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Live Price Summary Card */}
          <div className="col-lg-4">
            <div className="luxury-card p-4 position-sticky" style={{ top: "96px" }}>
              <img
                src={selectedRoom.image || "/img/hotel-01.jpg"}
                alt={selectedRoom.name}
                className="w-100 rounded-3 mb-3"
                style={{ height: "160px", objectFit: "cover" }}
              />
              <h5 className="font-serif-luxury fw-bold mb-1">{selectedRoom.name}</h5>
              <p className="small text-muted mb-3">
                {pricing.nights} {pricing.nights === 1 ? "Night" : "Nights"} • {guests}{" "}
                {guests === 1 ? "Guest" : "Guests"}
              </p>

              <div className="d-flex flex-column gap-2 small border-top pt-3">
                <div className="d-flex justify-content-between">
                  <span className="text-muted">
                    Room ({formatPrice(selectedRoom.price)} × {pricing.nights})
                  </span>
                  <span className="fw-semibold">{formatPrice(pricing.roomSubtotal)}</span>
                </div>

                {pricing.addOnsTotal > 0 && (
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Add-Ons</span>
                    <span className="fw-semibold">{formatPrice(pricing.addOnsTotal)}</span>
                  </div>
                )}

                <div className="d-flex justify-content-between">
                  <span className="text-muted">Subtotal</span>
                  <span className="fw-semibold">{formatPrice(pricing.subtotal)}</span>
                </div>

                {pricing.discountAmount > 0 && (
                  <div className="d-flex justify-content-between text-success">
                    <span>Discount ({appliedPromo?.code})</span>
                    <span>-{formatPrice(pricing.discountAmount)}</span>
                  </div>
                )}

                <div className="d-flex justify-content-between">
                  <span className="text-muted">Taxes &amp; GST (12%)</span>
                  <span className="fw-semibold">{formatPrice(pricing.taxes)}</span>
                </div>

                <div className="d-flex justify-content-between border-top pt-3 mt-1 fs-5 fw-bold text-dark">
                  <span>Total</span>
                  <span className="text-gold">{formatPrice(pricing.totalBill)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Booking;
