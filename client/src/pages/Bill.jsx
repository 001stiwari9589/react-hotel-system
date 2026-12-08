import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaArrowLeft, FaCheckCircle, FaPrint } from "react-icons/fa";
import HotelLogo from "../components/HotelLogo";
import { useHotel } from "../context/HotelContext";

const Bill = () => {
  const { state } = useLocation();
  const { formatPrice } = useHotel();

  useEffect(() => {
    document.title = "Invoice & Bill | Smart Hotel & Suites";
  }, []);

  const booking = state || {
    id: "BK-SAMPLE",
    name: "Guest User",
    email: "guest@example.com",
    phone: "9876543210",
    roomType: "AC Deluxe Room",
    checkIn: "2026-10-27",
    checkOut: "2026-10-29",
    guests: 2,
    numberOfNights: 2,
    subtotal: 5000,
    discountAmount: 0,
    taxes: 600,
    totalBill: 5600,
    addOns: ["Breakfast Package"],
    status: "Confirmed",
  };

  return (
    <div style={{ paddingTop: "96px" }} className="pb-5 bg-ivory min-vh-100">
      <div className="container py-4" style={{ maxWidth: "860px" }}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 no-print">
          <Link to="/my-bookings" className="btn btn-outline-navy btn-sm d-inline-flex align-items-center gap-2">
            <FaArrowLeft /> Back to My Bookings
          </Link>
          <button
            type="button"
            className="btn btn-gold btn-sm d-inline-flex align-items-center gap-2"
            onClick={() => window.print()}
          >
            <FaPrint /> Print / Save PDF
          </button>
        </div>

        <div className="luxury-card p-4 p-md-5 bg-white printable-area">
          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 border-bottom pb-4 mb-4">
            <HotelLogo size="lg" darkText />
            <div className="text-sm-end">
              <span className="badge rounded-pill bg-success-subtle text-success px-3 py-2 mb-2 d-inline-flex align-items-center gap-1">
                <FaCheckCircle /> {booking.status || "Confirmed"}
              </span>
              <div className="small text-muted">
                Booking ID: <strong className="text-dark">{booking.id}</strong>
              </div>
              <div className="small text-muted">
                Issued: {booking.bookedAt || new Date().toLocaleDateString("en-IN")}
              </div>
            </div>
          </div>

          <div className="row g-4 mb-4 small">
            <div className="col-sm-6">
              <h6 className="text-uppercase text-muted fw-bold small mb-2">Billed To</h6>
              <div className="fw-bold fs-6 text-dark">{booking.name}</div>
              <div className="text-muted">{booking.email}</div>
              <div className="text-muted">Phone: {booking.phone}</div>
            </div>
            <div className="col-sm-6 text-sm-end">
              <h6 className="text-uppercase text-muted fw-bold small mb-2">Stay Details</h6>
              <div>
                <strong>Check-In:</strong> {booking.checkIn} (2:00 PM)
              </div>
              <div>
                <strong>Check-Out:</strong> {booking.checkOut} (11:00 AM)
              </div>
              <div>
                <strong>Guests:</strong> {booking.guests} • <strong>Nights:</strong> {booking.numberOfNights || 1}
              </div>
            </div>
          </div>

          <div className="table-responsive mb-4">
            <table className="table table-bordered align-middle mb-0">
              <thead className="table-dark">
                <tr>
                  <th>Description</th>
                  <th className="text-center">Qty / Nights</th>
                  <th className="text-end">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong className="d-block">{booking.roomType}</strong>
                    <small className="text-muted">Luxury accommodation &amp; add-ons</small>
                    {booking.addOns?.length > 0 && (
                      <div className="small text-muted mt-1">
                        Add-ons: {booking.addOns.join(", ")}
                      </div>
                    )}
                  </td>
                  <td className="text-center">{booking.numberOfNights || 1}</td>
                  <td className="text-end fw-semibold">
                    {formatPrice(booking.subtotal || booking.totalBill)}
                  </td>
                </tr>
                {Number(booking.discountAmount) > 0 && (
                  <tr className="table-success">
                    <td colSpan="2">
                      Promo Discount {booking.promoCode ? `(${booking.promoCode})` : ""}
                    </td>
                    <td className="text-end fw-semibold">-{formatPrice(booking.discountAmount)}</td>
                  </tr>
                )}
                {Number(booking.taxes) > 0 && (
                  <tr>
                    <td colSpan="2">Taxes &amp; GST (12%)</td>
                    <td className="text-end">{formatPrice(booking.taxes)}</td>
                  </tr>
                )}
              </tbody>
              <tfoot>
                <tr>
                  <th colSpan="2" className="text-end fs-5">
                    Grand Total
                  </th>
                  <th className="text-end fs-5 text-dark">{formatPrice(booking.totalBill)}</th>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="text-center small text-muted border-top pt-3">
            Thank you for choosing Smart Hotel &amp; Suites • Lakeview Promenade, Bhopal • +91 95890 18011
          </div>
        </div>
      </div>
    </div>
  );
};

export default Bill;
