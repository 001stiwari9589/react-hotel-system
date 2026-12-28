import { Link } from "react-router-dom";
import { FaCrown, FaEnvelope, FaFacebookF, FaInstagram, FaMapMarkerAlt, FaPhoneAlt, FaWhatsapp } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-[#0b132b] text-slate-300 border-t border-[#c9a227]/30 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10">
          <div>
            <div className="flex items-center gap-2 text-white mb-3">
              <span className="w-9 h-9 rounded-full bg-[#c9a227] text-[#0b132b] flex items-center justify-center">
                <FaCrown size={15} />
              </span>
              <span className="font-serif-luxury text-xl font-bold">
                Smart<span className="text-[#c9a227]">Hotel</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Comfortable AC, Deluxe, Family, and Luxury rooms at Damoh Naka, Jabalpur with instant online booking and transparent tariffs.
            </p>
            <div className="flex items-center gap-2.5">
              <a
                href="tel:9589018011"
                aria-label="Call Hotel"
                className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center hover:border-[#c9a227] hover:text-[#c9a227] transition-colors"
              >
                <FaPhoneAlt size={13} />
              </a>
              <a
                href="https://wa.me/919589018011"
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center hover:border-[#c9a227] hover:text-[#c9a227] transition-colors"
              >
                <FaWhatsapp size={15} />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center hover:border-[#c9a227] hover:text-[#c9a227] transition-colors"
              >
                <FaInstagram size={14} />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center hover:border-[#c9a227] hover:text-[#c9a227] transition-colors"
              >
                <FaFacebookF size={13} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#eab308] mb-3">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-[#eab308] transition-colors">Home</Link></li>
              <li><Link to="/rooms" className="hover:text-[#eab308] transition-colors">Rooms &amp; Suites</Link></li>
              <li><Link to="/booking" className="hover:text-[#eab308] transition-colors">Book Room</Link></li>
              <li><Link to="/my-booking" className="hover:text-[#eab308] transition-colors">My Booking</Link></li>
              <li><Link to="/about" className="hover:text-[#eab308] transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-[#eab308] transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#eab308] mb-3">Contact &amp; Location</h3>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-start gap-2">
                <FaMapMarkerAlt className="text-[#eab308] mt-1 shrink-0" />
                <span>Damoh Naka, Jabalpur, MP</span>
              </li>
              <li className="flex items-center gap-2">
                <FaPhoneAlt className="text-[#eab308] shrink-0" />
                <a href="tel:9589018011" className="hover:text-[#eab308]">+91 95890 18011</a>
              </li>
              <li className="flex items-center gap-2">
                <FaEnvelope className="text-[#eab308] shrink-0" />
                <a href="mailto:001STiwari9589@gmail.com" className="hover:text-[#eab308] break-all">
                  001STiwari9589@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* White Copyright & Founder Strip (like northhindipandit.in) */}
        <div className="bg-white text-[#0b132b] rounded-lg px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm font-medium shadow">
          <span>© {new Date().getFullYear()} Smart Hotel. All rights reserved.</span>
          <span>
            Founder &amp; Developer: <strong className="font-bold">Satyam Tiwari</strong>
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
