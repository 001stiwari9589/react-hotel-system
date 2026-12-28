import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { FaBars, FaCrown, FaPhoneAlt, FaTimes } from "react-icons/fa";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/rooms", label: "Rooms" },
  { to: "/booking", label: "Book Room" },
  { to: "/my-booking", label: "My Booking" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 bg-white text-[#0b132b] border-b border-slate-200 transition-shadow duration-200 no-print ${
        scrolled ? "shadow-md" : "shadow-sm"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-2.5 text-[#0b132b]">
            <span className="w-9 h-9 rounded-full bg-[#0b132b] text-[#eab308] flex items-center justify-center shadow-sm">
              <FaCrown />
            </span>
            <span className="font-serif-luxury text-xl font-bold tracking-wide">
              Smart<span className="text-[#c9a227]">Hotel</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `text-sm font-semibold transition-colors ${
                    isActive ? "text-[#b48a10]" : "text-slate-700 hover:text-[#0b132b]"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <a
              href="tel:9589018011"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0b132b] border border-slate-300 px-3.5 py-2 rounded-full hover:border-[#0b132b] transition-colors"
            >
              <FaPhoneAlt className="text-[#c9a227]" /> +91 95890 18011
            </a>
            <Link
              to="/booking"
              className="bg-[#eab308] hover:bg-[#ca8a04] text-[#0b132b] text-sm font-bold px-4 py-2 rounded-full transition-colors shadow-sm"
            >
              Book Room
            </Link>
          </div>

          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setOpen((v) => !v)}
            className="md:hidden text-[#0b132b] p-2 rounded-lg border border-slate-300"
          >
            {open ? <FaTimes size={18} /> : <FaBars size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-2 shadow-lg">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-lg text-sm font-semibold ${
                  isActive ? "bg-amber-50 text-[#b48a10]" : "text-slate-700"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <a
            href="tel:9589018011"
            className="block text-center text-sm font-bold text-[#0b132b] border border-slate-300 py-2 rounded-lg mt-2"
          >
            Call: +91 95890 18011
          </a>
        </div>
      )}
    </header>
  );
};

export default Navbar;
