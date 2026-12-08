import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { FaBars, FaHeart, FaTimes, FaUserShield } from "react-icons/fa";
import HotelLogo from "./HotelLogo";
import { useHotel } from "../context/HotelContext";
import { CURRENCIES } from "../utils/currency";

const Navbar = () => {
  const { currency, changeCurrency, wishlist, isAdmin } = useHotel();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar navbar-expand-lg navbar-dark fixed-top luxury-navbar py-2 no-print">
      <div className="container">
        <Link to="/" className="navbar-brand py-1" onClick={closeMenu}>
          <HotelLogo size="md" />
        </Link>

        <div className="d-flex align-items-center gap-2 d-lg-none">
          <Link
            to="/rooms?wishlist=1"
            className="btn btn-sm position-relative text-white p-2"
            aria-label="Wishlist"
            onClick={closeMenu}
          >
            <FaHeart className={wishlist.length > 0 ? "text-gold" : "text-white-50"} />
            {wishlist.length > 0 && (
              <span
                className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark"
                style={{ fontSize: "0.65rem" }}
              >
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            className="btn btn-sm text-white border border-secondary border-opacity-50 p-2"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <FaTimes size={18} /> : <FaBars size={18} />}
          </button>
        </div>

        <div className={`collapse navbar-collapse ${menuOpen ? "show" : ""}`}>
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0 align-items-lg-center gap-lg-1">
            <li className="nav-item">
              <NavLink to="/" end className="nav-link" onClick={closeMenu}>
                Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/about" className="nav-link" onClick={closeMenu}>
                About
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/rooms" className="nav-link" onClick={closeMenu}>
                Rooms &amp; Suites
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/my-bookings" className="nav-link" onClick={closeMenu}>
                My Bookings
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/contact" className="nav-link" onClick={closeMenu}>
                Contact
              </NavLink>
            </li>
          </ul>

          <div className="d-flex flex-column flex-lg-row align-items-stretch align-items-lg-center gap-2 gap-lg-3 pb-3 pb-lg-0">
            {/* Currency Dropdown */}
            <select
              aria-label="Select currency"
              className="form-select form-select-sm bg-transparent text-white border-secondary border-opacity-50 w-auto"
              value={currency}
              onChange={(e) => changeCurrency(e.target.value)}
              style={{ minWidth: "96px", cursor: "pointer" }}
            >
              {Object.keys(CURRENCIES).map((code) => (
                <option key={code} value={code} className="text-dark bg-white">
                  {CURRENCIES[code].label}
                </option>
              ))}
            </select>

            {/* Wishlist Icon (Desktop) */}
            <Link
              to="/rooms?wishlist=1"
              className="d-none d-lg-inline-flex align-items-center justify-content-center position-relative text-white p-2 text-decoration-none"
              title="Saved Wishlist"
              aria-label="Wishlist"
              onClick={closeMenu}
            >
              <FaHeart size={17} className={wishlist.length > 0 ? "text-gold" : "text-white-50"} />
              {wishlist.length > 0 && (
                <span
                  className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark"
                  style={{ fontSize: "0.65rem" }}
                >
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Book Now Gold CTA */}
            <Link
              to="/booking"
              className="btn btn-gold btn-sm px-3 py-2 text-center"
              onClick={closeMenu}
            >
              Book Now
            </Link>

            {/* Discreet Admin Link */}
            <Link
              to={isAdmin ? "/admin" : "/admin-login"}
              className="nav-link small text-white-50 d-inline-flex align-items-center gap-1 px-1"
              title="Staff & Admin Portal"
              onClick={closeMenu}
            >
              <FaUserShield size={13} />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
