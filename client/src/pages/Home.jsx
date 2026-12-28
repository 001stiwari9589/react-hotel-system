import { isValidElement, useEffect, useRef, useState } from "react";
import {
  FaBolt,
  FaCar,
  FaChevronDown,
  FaConciergeBell,
  FaMedkit,
  FaPlaneArrival,
  FaTshirt,
  FaUtensils,
  FaVideo,
  FaWifi,
} from "react-icons/fa";
import Hero from "../components/Hero";
import HotelServices from "../components/HotelServices";
import GuestReviews from "../components/GuestReviews";

const STATS = [
  { target: 15000, suffix: "+", label: "Happy Guests Hosted" },
  { target: 45, suffix: "+", label: "AC & Luxury Rooms" },
  { target: 98, suffix: "%", label: "Guest Satisfaction Rate" },
  { target: 10, suffix: "+", label: "Years of Warm Hospitality" },
];

const FACILITIES = [
  { icon: FaWifi, title: "Free Wi-Fi", desc: "High-speed wireless internet in all rooms and lobby." },
  { icon: FaCar, title: "Free Parking", desc: "Spacious, secure on-site parking for cars & two-wheelers." },
  { icon: FaUtensils, title: "In-House Restaurant", desc: "Freshly prepared Indian & continental meals served hot." },
  { icon: FaConciergeBell, title: "24/7 Room Service", desc: "Prompt in-room dining, housekeeping, and front-desk care." },
  { icon: FaBolt, title: "24h Power Backup", desc: "Uninterrupted generator & inverter backup across the hotel." },
  { icon: FaVideo, title: "CCTV Security", desc: "Round-the-clock CCTV monitoring and secure entry." },
  { icon: FaTshirt, title: "Laundry Service", desc: "Same-day washing, pressing, and dry-cleaning service." },
  { icon: FaPlaneArrival, title: "Pickup & Drop", desc: "On-request station & airport cab arrangement." },
  { icon: FaMedkit, title: "Doctor on Call", desc: "Immediate medical assistance available whenever needed." },
];

const FAQS = [
  {
    q: "What are the standard check-in and check-out times?",
    a: "Standard check-in is at 2:00 PM and check-out is at 11:00 AM. Early check-in or late check-out can be requested subject to room availability.",
  },
  {
    q: "What is your booking cancellation policy?",
    a: "You can cancel your reservation online from the My Booking or Bill page before your check-in date at no extra charge.",
  },
  {
    q: "Is parking and high-speed Wi-Fi included in the room tariff?",
    a: "Yes, complimentary on-site parking and high-speed Wi-Fi are included with every room category at no additional cost.",
  },
  {
    q: "Which ID proofs are accepted at check-in?",
    a: "All guests above 18 years are requested to present a valid government-issued photo ID such as Aadhaar Card, Passport, Driving License, or Voter ID.",
  },
  {
    q: "Are family suites and extra bedding available for children?",
    a: "Yes, our Family Suite and Luxury Room accommodate up to 4 guests, and extra bedding can be arranged at reception on request.",
  },
  {
    q: "How do I download my booking invoice or verify my reservation?",
    a: "Immediately after booking, your digital invoice opens automatically. You can also visit the My Booking page anytime using your Booking ID and 10-digit mobile number.",
  },
];

function AnimatedCounter({ target, suffix = "" }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const duration = 1100;
          const startTime = performance.now();
          const tick = (now) => {
            const progress = Math.min(1, (now - startTime) / duration);
            setCount(Math.round(target * progress));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref}>
      {count.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

const Home = () => {
  const [openFaq, setOpenFaq] = useState(-1);
  const [showAllFaqMobile, setShowAllFaqMobile] = useState(false);

  useEffect(() => {
    document.title = "Smart Hotel | Comfortable Stays & Instant Booking";
  }, []);

  return (
    <div>
      <Hero />

      <HotelServices />

      {/* Animated Stats Counter Banner */}
      <section className="py-14 bg-[#0b132b] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {STATS.map((s) => (
              <div key={s.label} className="flex flex-col items-center">
                <div className="font-serif-luxury text-3xl sm:text-5xl font-bold text-[#eab308] mb-2">
                  <AnimatedCounter target={s.target} suffix={s.suffix} />
                </div>
                <div className="text-xs sm:text-sm text-slate-200 font-medium mb-3">
                  {s.label}
                </div>
                <span className="w-8 h-0.5 bg-[#c9a227]/70 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <GuestReviews />

      {/* Hotel Facilities Section */}
      <section className="pt-10 pb-8 sm:py-14 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#a68216]">
              Guest Amenities
            </span>
            <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-[#0b132b] mt-1">
              Hotel Facilities &amp; Services
            </h2>
          </div>

          <div className="grid grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
            {FACILITIES.map((item) => (
              <div
                key={item.title}
                className="facility-card group flex flex-col items-center text-center gap-1.5 rounded-xl border border-slate-200 bg-white px-1.5 py-3 sm:p-5 shadow-sm"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-amber-400 transition-transform duration-300 group-hover:scale-110">
                  {isValidElement(item.icon) ? item.icon : <item.icon />}
                </span>
                <h3 className="text-[11px] sm:text-sm font-semibold leading-tight text-black">
                  {item.title}
                </h3>
                <p className="hidden sm:block text-xs leading-relaxed text-slate-700">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Smooth Animated FAQ Accordion (Minimized on mobile) */}
      <section className="py-6 sm:py-16 bg-[#faf8f4] border-t border-slate-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-4 sm:mb-10">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#a68216]">
              Clear &amp; Transparent Answers
            </span>
            <h2 className="font-serif-luxury text-xl sm:text-3xl font-bold text-[#0b132b] mt-1">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-1.5 sm:space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              const hideOnMobile = !showAllFaqMobile && idx >= 3;
              return (
                <div
                  key={item.q}
                  className={`bg-white rounded-lg sm:rounded-xl border border-slate-200 overflow-hidden transition-shadow hover:shadow-sm ${
                    hideOnMobile ? "hidden sm:block" : ""
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-3 py-2 sm:px-5 sm:py-4 text-left flex items-center justify-between gap-2.5 font-semibold text-[11px] sm:text-base text-[#0b132b] hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <FaChevronDown
                      size={11}
                      className={`text-[#c9a227] shrink-0 transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <div
                    className={`grid transition-all duration-300 ease-in-out ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-3 pb-2.5 pt-1.5 sm:px-5 sm:pb-4 text-[11px] sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                        {item.a}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {FAQS.length > 3 && (
            <div className="mt-3 text-center sm:hidden">
              <button
                type="button"
                onClick={() => setShowAllFaqMobile((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#c9a227]/60 bg-white text-[11px] font-semibold text-[#0b132b] shadow-xs cursor-pointer"
              >
                {showAllFaqMobile ? "Show Fewer FAQs" : `View All FAQs (${FAQS.length})`}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
