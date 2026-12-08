import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaEnvelope,
  FaFacebookF,
  FaInstagram,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaTwitter,
} from "react-icons/fa";
import HotelLogo from "./HotelLogo";
import { apiPost } from "../utils/api";
import { useHotel } from "../context/HotelContext";

const Footer = () => {
  const { showToast } = useHotel();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const data = await apiPost("/api/vip", { email: email.trim(), promoCode: "VIP10" });
      showToast(data.message || "Subscribed! Use code VIP10 for 10% off.", "success");
      setEmail("");
    } catch (err) {
      showToast(err.message || "Could not subscribe right now.", "danger");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-navy text-light pt-5 pb-4 border-top border-warning border-opacity-25 no-print">
      <div className="container">
        <div className="row g-4 pb-4 border-bottom border-secondary border-opacity-25">
          {/* Brand */}
          <div className="col-lg-4 col-md-6">
            <div className="mb-3">
              <HotelLogo size="md" />
            </div>
            <p className="text-white-50 small lh-lg mb-3">
              Timeless Indian hospitality paired with smart room automation, curated fine dining, and instant online reservations.
            </p>
            <div className="d-flex gap-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="btn btn-sm btn-outline-light rounded-circle d-inline-flex align-items-center justify-content-center"
                style={{ width: "36px", height: "36px" }}
              >
                <FaInstagram />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="btn btn-sm btn-outline-light rounded-circle d-inline-flex align-items-center justify-content-center"
                style={{ width: "36px", height: "36px" }}
              >
                <FaFacebookF />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Twitter"
                className="btn btn-sm btn-outline-light rounded-circle d-inline-flex align-items-center justify-content-center"
                style={{ width: "36px", height: "36px" }}
              >
                <FaTwitter />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-lg-2 col-md-6">
            <h6 className="text-gold text-uppercase fw-bold small mb-3" style={{ letterSpacing: "0.12em" }}>
              Quick Links
            </h6>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
              <li>
                <Link to="/" className="text-white-50 text-decoration-none">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-white-50 text-decoration-none">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/rooms" className="text-white-50 text-decoration-none">
                  Rooms &amp; Suites
                </Link>
              </li>
              <li>
                <Link to="/booking" className="text-white-50 text-decoration-none">
                  Book a Stay
                </Link>
              </li>
              <li>
                <Link to="/my-bookings" className="text-white-50 text-decoration-none">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="text-white-50 text-decoration-none">
                  FAQs
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="col-lg-3 col-md-6">
            <h6 className="text-gold text-uppercase fw-bold small mb-3" style={{ letterSpacing: "0.12em" }}>
              Contact Us
            </h6>
            <ul className="list-unstyled small text-white-50 d-flex flex-column gap-2 mb-0">
              <li className="d-flex align-items-start gap-2">
                <FaMapMarkerAlt className="text-gold mt-1 flex-shrink-0" />
                <span>Lakeview Promenade, Bhopal, Madhya Pradesh 462001</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <FaPhoneAlt className="text-gold flex-shrink-0" />
                <span>+91 95890 18011</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <FaEnvelope className="text-gold flex-shrink-0" />
                <span>concierge@smarthotel.in</span>
              </li>
              <li className="mt-1">
                <Link to="/contact" className="text-gold text-decoration-none fw-semibold">
                  Send an Enquiry →
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="col-lg-3 col-md-6">
            <h6 className="text-gold text-uppercase fw-bold small mb-3" style={{ letterSpacing: "0.12em" }}>
              VIP Newsletter
            </h6>
            <p className="text-white-50 small mb-3">
              Join for seasonal offers and receive an instant <strong>10% off</strong> promo code (<code>VIP10</code>).
            </p>
            <form onSubmit={handleNewsletter} className="d-flex flex-column gap-2">
              <input
                type="email"
                required
                className="form-control form-control-sm bg-dark text-white border-secondary"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit" disabled={submitting} className="btn btn-gold btn-sm">
                {submitting ? "Joining..." : "Join VIP Club"}
              </button>
            </form>
          </div>
        </div>

        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center pt-3 gap-2 small text-white-50">
          <span>© {new Date().getFullYear()} Smart Hotel &amp; Suites. All rights reserved.</span>
          <div className="d-flex gap-3">
            <Link to="/#amenities" className="text-white-50 text-decoration-none">
              Amenities
            </Link>
            <Link to="/contact" className="text-white-50 text-decoration-none">
              Support
            </Link>
            <Link to="/admin-login" className="text-white-50 text-decoration-none">
              Staff Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
