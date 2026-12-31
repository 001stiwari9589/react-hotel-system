import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaChevronLeft, FaChevronRight, FaTimes } from "react-icons/fa";

const ITEMS = [
  // Row 1: Rooms & Suites
  {
    id: "deluxe-king",
    roomId: "deluxe",
    title: "Deluxe King Room",
    tag: "24 Hrs Stay • Breakfast Included",
    image: "/img/hotel-02.jpg",
    desc: "Plush king bed, city view balcony, high-speed Wi-Fi, and 24/7 room service for business & leisure.",
    amenities: ["King Size Bed", "City View Balcony", "Complimentary Breakfast", "High-Speed Wi-Fi"],
  },
  {
    id: "executive-suite",
    roomId: "executive",
    title: "Executive Suite",
    tag: "Lounge Access • King Bed",
    image: "/img/hotel-08.jpg",
    desc: "Spacious living area, work desk, rain shower, and complimentary evening refreshments.",
    amenities: ["Executive Lounge", "Work Desk", "Rain Shower", "Evening Refreshments"],
  },
  {
    id: "family-heritage",
    roomId: "family",
    title: "Family Heritage Suite",
    tag: "4 Guests • Interconnected",
    image: "/img/hotel-04.jpg",
    desc: "Two luxury bedrooms, kids-friendly amenities, dining corner, and private sit-out terrace.",
    amenities: ["2 Bedrooms", "Private Sit-Out", "Dining Corner", "Kids-Friendly"],
  },
  {
    id: "honeymoon-villa",
    roomId: "honeymoon",
    title: "Honeymoon Pool Villa",
    tag: "Private Plunge Pool",
    image: "/img/hotel-01.jpg",
    desc: "Romantic candlelit decor, private heated pool, jacuzzi tub, and complimentary floating breakfast.",
    amenities: ["Private Plunge Pool", "Jacuzzi Tub", "Floating Breakfast", "Candlelit Decor"],
  },
  {
    id: "presidential-royal",
    roomId: "presidential",
    title: "Presidential Royal Suite",
    tag: "Butler Service • Airport Pickup",
    image: "/img/hotel-06.jpg",
    desc: "Panoramic skyline view, private dining room, spa access, and dedicated 24-hour concierge.",
    amenities: ["Dedicated Butler", "Airport Pickup", "Private Dining", "Spa Access"],
  },
  // Row 2: Dining, Events & Experiences
  {
    id: "rooftop-dining",
    isService: true,
    title: "Rooftop Fine Dining",
    tag: "7 PM – 11:30 PM • Live Music",
    image: "/img/hotel-03.jpg",
    desc: "Authentic Indian & Continental cuisine under the stars with curated mocktails and candlelit tables.",
    amenities: ["Live Music", "Open-Air Seating", "Indian & Continental", "Mocktail Bar"],
  },
  {
    id: "grand-banquet",
    isService: true,
    title: "Grand Banquet & Wedding Hall",
    tag: "Up to 500 Guests • AC Hall",
    image: "/img/hotel-05.jpg",
    desc: "Royal pillarless banquet hall with custom decor, catering, and valet parking for weddings & conferences.",
    amenities: ["500 Guest Capacity", "Pillarless AC Hall", "In-House Catering", "Valet Parking"],
  },
  {
    id: "ayurvedic-spa",
    isService: true,
    title: "Ayurvedic Spa & Wellness",
    tag: "60–90 Min Sessions",
    image: "/img/hotel-07.jpg",
    desc: "Rejuvenating Abhyanga therapy, steam bath, and aromatherapy massages by certified therapists.",
    amenities: ["Abhyanga Therapy", "Steam Bath", "Aromatherapy", "Certified Therapists"],
  },
  {
    id: "airport-transfer",
    isService: true,
    title: "24/7 Airport Transfer",
    tag: "Sedan & SUV Fleet",
    image: "/img/hotel-02.jpg",
    desc: "Punctual chauffeur-driven pickup & drop with flight tracking and complimentary bottled water.",
    amenities: ["Flight Tracking", "Chauffeur Driven", "AC Sedan & SUV", "24/7 Availability"],
  },
  {
    id: "conference-boardroom",
    isService: true,
    title: "Conference & Boardroom",
    tag: "4K Projector • High-Speed Wi-Fi",
    image: "/img/hotel-08.jpg",
    desc: "Soundproof corporate meeting rooms with tea/coffee service and executive lunch packages.",
    amenities: ["4K Projector", "Soundproof Room", "High-Speed Wi-Fi", "Executive Catering"],
  },
];

const ROW_1 = ITEMS.slice(0, 5);
const ROW_2 = ITEMS.slice(5);

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function animateScrollOneCard(el, direction, duration = 700) {
  if (!el) return;
  if (el._scrollRaf) {
    cancelAnimationFrame(el._scrollRaf);
    el._scrollRaf = null;
  }

  const firstCard = el.firstElementChild;
  const gap = parseFloat(getComputedStyle(el).columnGap) || 20;
  const step = firstCard ? firstCard.getBoundingClientRect().width + gap : 350;
  const start = el.scrollLeft;
  const max = Math.max(0, el.scrollWidth - el.clientWidth);
  const target = Math.max(0, Math.min(max, start + direction * step));

  if (Math.abs(target - start) < 1) return;

  const startTime = performance.now();
  const tick = (now) => {
    const progress = Math.min(1, (now - startTime) / duration);
    el.scrollLeft = start + (target - start) * easeInOutCubic(progress);
    if (progress < 1) {
      el._scrollRaf = requestAnimationFrame(tick);
    } else {
      el._scrollRaf = null;
    }
  };
  el._scrollRaf = requestAnimationFrame(tick);
}

function getCircularDiff(index, active, total) {
  let diff = index - active;
  const half = Math.floor(total / 2);
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

const ServiceCard = ({ item, onViewDetails }) => (
  <article
    onClick={() => onViewDetails(item)}
    className="hotel-service-card bg-white flex flex-col h-full min-h-[415px] md:min-h-[435px] cursor-pointer"
  >
    <div className="relative aspect-[16/10] overflow-hidden bg-[#0b132b]">
      <img
        src={item.image}
        alt={item.title}
        loading="lazy"
        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
      />
      <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#0b132b]/85 text-[#f5d77f] text-[11px] font-semibold border border-[#c9a227]/50 backdrop-blur-sm">
        ⏱️ {item.tag}
      </span>
    </div>

    <div className="p-5 sm:p-6 flex-1 flex flex-col">
      <h3 className="font-serif-luxury text-lg font-bold text-[#0b132b] mb-2">
        {item.title}
      </h3>
      <p className="text-sm text-slate-600 line-clamp-2 mb-4 flex-1">{item.desc}</p>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onViewDetails(item);
        }}
        className="inline-flex items-center justify-center self-start px-3.5 py-1.5 rounded-full border border-[#c9a227]/60 bg-[#faf8f4] text-xs font-semibold text-[#0b132b] hover:bg-[#0b132b] hover:text-[#eab308] mb-3.5 cursor-pointer transition-colors"
      >
        View Details &amp; Amenities →
      </button>

      <Link
        to={item.isService ? `/contact?subject=${encodeURIComponent(item.title)}` : `/booking?roomId=${item.roomId}`}
        onClick={(e) => e.stopPropagation()}
        className="w-full text-center bg-[#eab308] hover:bg-[#ca8a04] text-[#0b132b] text-sm font-bold py-2.5 rounded-full transition-colors"
      >
        {item.isService ? "Enquire Now" : "Book Room"}
      </Link>
    </div>
  </article>
);

const CarouselRow = ({ label, items, onViewDetails }) => {
  const trackRef = useRef(null);
  const [mobileIdx, setMobileIdx] = useState(0);
  const touchStartX = useRef(0);

  const prevMobile = () => setMobileIdx((i) => (i - 1 + items.length) % items.length);
  const nextMobile = () => setMobileIdx((i) => (i + 1) % items.length);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (dx > 40) prevMobile();
    else if (dx < -40) nextMobile();
  };

  return (
    <div className="mb-10 last:mb-0">
      <h3 className="font-serif-luxury text-xl font-bold text-[#0b132b] mb-4 px-1">
        {label}
      </h3>

      {/* Desktop Track (> 768px) */}
      <div className="hidden md:block relative px-5">
        <button
          type="button"
          aria-label={`Previous ${label}`}
          onClick={() => animateScrollOneCard(trackRef.current, -1, 900)}
          className="carousel-arrow-btn carousel-arrow-left -left-3"
        >
          <FaChevronLeft size={14} />
        </button>

        <div ref={trackRef} className="hs-desktop-track">
          {items.map((item) => (
            <div key={item.id} className="hs-desktop-item">
              <ServiceCard item={item} onViewDetails={onViewDetails} />
            </div>
          ))}
        </div>

        <button
          type="button"
          aria-label={`Next ${label}`}
          onClick={() => animateScrollOneCard(trackRef.current, 1, 900)}
          className="carousel-arrow-btn carousel-arrow-right -right-3"
        >
          <FaChevronRight size={14} />
        </button>
      </div>

      {/* Mobile Center-Peeking Carousel (<= 768px) */}
      <div
        className="md:hidden relative"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <button
          type="button"
          aria-label={`Previous ${label}`}
          onClick={prevMobile}
          className="carousel-arrow-btn carousel-arrow-left left-0"
        >
          <FaChevronLeft size={13} />
        </button>

        <div className="mobile-stage">
          {items.map((item, idx) => {
            const diff = getCircularDiff(idx, mobileIdx, items.length);
            let cls = "mobile-slide mobile-slide-hidden";
            let onClick;
            if (diff === 0) cls = "mobile-slide mobile-slide-active";
            else if (diff === -1) {
              cls = "mobile-slide mobile-slide-prev";
              onClick = prevMobile;
            } else if (diff === 1) {
              cls = "mobile-slide mobile-slide-next";
              onClick = nextMobile;
            }
            return (
              <div key={item.id} className={cls} onClick={onClick}>
                <ServiceCard item={item} onViewDetails={onViewDetails} />
              </div>
            );
          })}
        </div>

        <button
          type="button"
          aria-label={`Next ${label}`}
          onClick={nextMobile}
          className="carousel-arrow-btn carousel-arrow-right right-0"
        >
          <FaChevronRight size={13} />
        </button>
      </div>
    </div>
  );
};

const HotelServices = () => {
  const [activeItem, setActiveItem] = useState(null);

  useEffect(() => {
    if (!activeItem) return;
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, [activeItem]);

  return (
    <section className="py-14 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-[#a68216]">
          Curated Hospitality
        </span>
        <h2 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#0b132b] mt-1 mb-2">
          Luxury Rooms, Suites &amp; Hotel Experiences
        </h2>
        <p className="text-sm text-slate-600">
          Explore our signature accommodations alongside fine dining, events, and wellness services.
        </p>
      </div>

      <CarouselRow label="Rooms & Suites" items={ROW_1} onViewDetails={setActiveItem} />
      <CarouselRow label="Dining, Events & Experiences" items={ROW_2} onViewDetails={setActiveItem} />

      {/* Details Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-[#c9a227]/40"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-48">
              <img src={activeItem.image} alt={activeItem.title} className="w-full h-full object-cover" />
              <button
                type="button"
                aria-label="Close details"
                onClick={() => setActiveItem(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
              >
                <FaTimes size={14} />
              </button>
            </div>
            <div className="p-6">
              <span className="text-xs font-bold text-[#a68216] uppercase">{activeItem.tag}</span>
              <h3 className="font-serif-luxury text-2xl font-bold text-[#0b132b] mt-1 mb-2">
                {activeItem.title}
              </h3>
              <p className="text-sm text-slate-600 mb-4">{activeItem.desc}</p>
              <div className="flex flex-wrap gap-2 mb-5">
                {activeItem.amenities.map((a) => (
                  <span
                    key={a}
                    className="px-2.5 py-1 rounded-full bg-[#faf8f4] border border-slate-200 text-xs font-medium text-slate-700"
                  >
                    ✓ {a}
                  </span>
                ))}
              </div>
              <Link
                to={
                  activeItem.isService
                    ? `/contact?subject=${encodeURIComponent(activeItem.title)}`
                    : `/booking?roomId=${activeItem.roomId}`
                }
                onClick={() => setActiveItem(null)}
                className="block w-full text-center bg-[#eab308] hover:bg-[#ca8a04] text-[#0b132b] font-bold py-2.5 rounded-full transition-colors"
              >
                {activeItem.isService ? "Enquire Now" : "Book Room"}
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default HotelServices;
