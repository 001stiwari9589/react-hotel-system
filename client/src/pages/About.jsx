import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaAward,
  FaClock,
  FaFileInvoice,
  FaMapMarkerAlt,
  FaShieldAlt,
  FaWifi,
} from "react-icons/fa";

const PILLARS = [
  {
    icon: FaMapMarkerAlt,
    title: "Prime Damoh Naka Location",
    desc: "Direct access to Jabalpur's main transit hubs, railway station, business districts, and popular sightseeing spots.",
  },
  {
    icon: FaFileInvoice,
    title: "Transparent Tariff & Instant Bill",
    desc: "Zero hidden charges with live tariff display and instant printable digital booking invoices.",
  },
  {
    icon: FaShieldAlt,
    title: "24/7 Security & Power Backup",
    desc: "Round-the-clock CCTV surveillance, attentive front-desk support, and uninterrupted power backup.",
  },
  {
    icon: FaWifi,
    title: "High-Speed Wi-Fi & Hygiene",
    desc: "Sanitized, freshly laundered rooms with dedicated work-friendly high-speed Wi-Fi across all floors.",
  },
];

const HIGHLIGHTS = [
  { value: "10+", label: "Years of Hospitality" },
  { value: "45+", label: "Well-Appointed Rooms" },
  { value: "10,000+", label: "Happy Guests Hosted" },
  { value: "24/7", label: "Front Desk & Room Service" },
];

const LANDMARKS = [
  { place: "Jabalpur Junction Railway Station", distance: "~4.5 km (12 mins)" },
  { place: "Madan Mahal Railway Station", distance: "~3.8 km (10 mins)" },
  { place: "ISBT Bus Stand, Jabalpur", distance: "~2.5 km (8 mins)" },
  { place: "Dumna Airport (JLR)", distance: "~17 km (30 mins)" },
  { place: "Bhedaghat & Dhuandhar Falls", distance: "~23 km (35 mins)" },
  { place: "Rani Durgavati Museum", distance: "~5.0 km (15 mins)" },
];

const About = () => {
  useEffect(() => {
    document.title = "About Us | Smart Hotel Management System";
  }, []);

  return (
    <div className="bg-[#faf8f4]">
      {/* Our Story */}
      <section className="py-12 sm:py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#a68216]">
              Our Story
            </span>
            <h1 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#0b132b] mt-1 mb-4">
              Warm Hospitality in the Heart of Jabalpur
            </h1>
            <p className="text-slate-600 leading-relaxed mb-4">
              Located at Damoh Naka, Jabalpur, Smart Hotel offers thoughtfully designed AC, Non-AC,
              Deluxe, Family, and Luxury rooms crafted for families, corporate travelers, and tourists.
            </p>
            <p className="text-slate-600 leading-relaxed mb-6">
              With transparent pricing, 24/7 room service, power backup, CCTV security, and instant
              digital booking invoices, your stay is effortless from check-in to check-out.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/rooms"
                className="inline-block bg-[#eab308] hover:bg-[#ca8a04] text-[#0b132b] font-bold px-6 py-3 rounded-full transition-colors"
              >
                Explore Our Rooms
              </Link>
              <Link
                to="/booking"
                className="inline-block border-2 border-[#0b132b] text-[#0b132b] hover:bg-[#0b132b] hover:text-white font-bold px-6 py-3 rounded-full transition-colors"
              >
                Book Your Stay
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <img
              src="/img/hotel-01.jpg"
              alt="Smart Hotel Courtyard"
              className="rounded-2xl h-56 sm:h-64 w-full object-cover shadow-md"
            />
            <img
              src="/img/hotel-02.jpg"
              alt="Smart Hotel AC Deluxe Room"
              className="rounded-2xl h-56 sm:h-64 w-full object-cover shadow-md mt-6"
            />
          </div>
        </div>
      </section>

      {/* Highlights Band */}
      <section className="py-10 sm:py-12 bg-[#0b132b] text-white border-y border-[#c9a227]/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {HIGHLIGHTS.map((item) => (
              <div key={item.label} className="flex flex-col items-center">
                <div className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#e5c158]">
                  {item.value}
                </div>
                <div className="text-xs sm:text-sm text-slate-300 mt-1">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Smart Hotel */}
      <section className="py-12 sm:py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#a68216]">
            Why Guests Trust Us
          </span>
          <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-[#0b132b] mt-1">
            Designed for Comfort &amp; Peace of Mind
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="facility-card group bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col items-start"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0b132b] text-[#eab308] mb-4 transition-transform duration-300 group-hover:scale-110">
                  <Icon size={18} />
                </span>
                <h3 className="font-serif-luxury text-lg font-bold text-[#0b132b] mb-2">
                  {p.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Nearby Connectivity & Timings */}
      <section className="py-12 sm:py-14 bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 bg-[#0b132b] text-white rounded-2xl p-7 shadow-md">
              <div className="inline-flex items-center gap-2 text-[#eab308] text-xs font-bold uppercase tracking-wider mb-2">
                <FaAward /> Guest Policy &amp; Timings
              </div>
              <h3 className="font-serif-luxury text-2xl font-bold mb-4">
                Check-In &amp; Stay Information
              </h3>
              <ul className="space-y-3 text-sm text-slate-200">
                <li className="flex items-start gap-2.5">
                  <FaClock className="text-[#eab308] mt-1 shrink-0" />
                  <span>
                    <strong>Check-In:</strong> 2:00 PM &nbsp;|&nbsp; <strong>Check-Out:</strong> 11:00 AM
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <FaShieldAlt className="text-[#eab308] mt-1 shrink-0" />
                  <span>
                    Valid government photo ID (Aadhaar, Passport, Driving License, or Voter ID) required at check-in.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <FaMapMarkerAlt className="text-[#eab308] mt-1 shrink-0" />
                  <span>Damoh Naka, Jabalpur, Madhya Pradesh, India</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-7">
              <span className="text-xs font-bold uppercase tracking-widest text-[#a68216]">
                Connectivity
              </span>
              <h3 className="font-serif-luxury text-2xl font-bold text-[#0b132b] mt-1 mb-4">
                Nearby Jabalpur Landmarks
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {LANDMARKS.map((l) => (
                  <div
                    key={l.place}
                    className="rounded-xl border border-slate-200 bg-[#faf8f4] px-4 py-3 flex items-center justify-between gap-2"
                  >
                    <span className="text-xs sm:text-sm font-semibold text-[#0b132b]">{l.place}</span>
                    <span className="text-[11px] font-bold text-[#a68216] shrink-0">{l.distance}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 bg-[#faf8f4] border border-[#c9a227]/40 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-serif-luxury text-xl sm:text-2xl font-bold text-[#0b132b]">
                Have questions or planning a group stay?
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Reach our 24/7 reception desk on call, WhatsApp, or via our contact form.
              </p>
            </div>
            <Link
              to="/contact"
              className="shrink-0 bg-[#0b132b] hover:bg-[#1a2548] text-white font-bold px-6 py-3 rounded-full transition-colors"
            >
              Contact Us →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
