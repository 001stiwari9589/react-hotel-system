import { useEffect, useRef, useState } from "react";
import { FaCheckCircle, FaChevronLeft, FaChevronRight, FaStar, FaTimes } from "react-icons/fa";
import useAutoScroll from "../hooks/useAutoScroll";

const REVIEWS = [
  {
    id: 1,
    initials: "RV",
    avatarBg: "#0b132b",
    name: "Rohit Verma",
    city: "Mumbai",
    stayTag: "Executive Suite • 3 Nights",
    image: "/img/hotel-08.jpg",
    quote:
      "Immaculate rooms, polite staff, and peaceful atmosphere. Check-in took barely two minutes and the rooftop dinner was unforgettable.",
  },
  {
    id: 2,
    initials: "PN",
    avatarBg: "#7c2d12",
    name: "Priya Nair",
    city: "Hyderabad",
    stayTag: "Family Heritage Suite • 2 Nights",
    image: "/img/hotel-04.jpg",
    quote:
      "Booked the Family Heritage Suite for a wedding trip. Spacious beds, spotless washrooms, and safe valet parking made our stay effortless.",
  },
  {
    id: 3,
    initials: "AT",
    avatarBg: "#1e3a8a",
    name: "Ankit Tiwari",
    city: "Bengaluru",
    stayTag: "Deluxe King Room • 4 Nights",
    image: "/img/hotel-02.jpg",
    quote:
      "Blazing fast Wi-Fi for my remote work calls and quiet rooms. Instant online booking and PDF invoice saved me so much time.",
  },
  {
    id: 4,
    initials: "MK",
    avatarBg: "#065f46",
    name: "Meera Kapoor",
    city: "Delhi",
    stayTag: "Honeymoon Pool Villa • 2 Nights",
    image: "/img/hotel-01.jpg",
    quote:
      "Romantic candlelit setup, warm heated plunge pool, and floating breakfast by the water—best anniversary getaway we have ever had.",
  },
  {
    id: 5,
    initials: "SJ",
    avatarBg: "#6b21a8",
    name: "Saurabh Joshi",
    city: "Pune",
    stayTag: "Presidential Royal Suite • 2 Nights",
    image: "/img/hotel-06.jpg",
    quote:
      "Honest pricing with zero hidden charges. Their 24/7 chauffeur team picked us up right on time from the airport at 5 AM.",
  },
  {
    id: 6,
    initials: "NK",
    avatarBg: "#9a3412",
    name: "Neha Kulkarni",
    city: "Nagpur",
    stayTag: "Deluxe King Room • 1 Night",
    image: "/img/hotel-03.jpg",
    quote:
      "Warm hospitality from the moment we stepped in. Plush mattresses, fresh linens, and prompt late-night room service.",
  },
  {
    id: 7,
    initials: "AM",
    avatarBg: "#0f766e",
    name: "Arjun Malhotra",
    city: "Indore",
    stayTag: "Conference & Stay • 3 Nights",
    image: "/img/hotel-05.jpg",
    quote:
      "Hosted our 40-person corporate summit here. Soundproof boardroom, 4K projection, and delicious lunch buffet.",
  },
];

function getCircularDiff(index, active, total) {
  let diff = index - active;
  const half = Math.floor(total / 2);
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

const ReviewCard = ({ review, onReadMore }) => {
  const truncated =
    review.quote.length > 95 ? `${review.quote.slice(0, 95).trim()}...` : review.quote;

  return (
    <article
      onClick={() => onReadMore(review)}
      className="review-card-smooth bg-white rounded-2xl p-5 sm:p-6 border border-[#c9a227]/30 shadow-sm w-full min-h-[260px] sm:min-h-[275px] flex flex-col justify-between cursor-pointer"
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2.5">
            <span
              className="w-9 h-9 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
              style={{ backgroundColor: review.avatarBg }}
            >
              {review.initials}
            </span>
            <div>
              <div className="font-semibold text-sm text-[#0b132b]">{review.name}</div>
              <div className="text-[11px] text-slate-500">{review.city}</div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
            <FaCheckCircle size={10} /> Verified Guest
          </span>
        </div>

        <div className="flex items-center justify-between mb-2">
          <div className="flex gap-0.5 text-[#eab308]">
            {Array.from({ length: 5 }).map((_, i) => (
              <FaStar key={i} size={12} />
            ))}
          </div>
          <span className="text-[11px] font-medium text-[#a68216]">{review.stayTag}</span>
        </div>

        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed mb-3">&ldquo;{truncated}&rdquo;</p>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onReadMore(review);
        }}
        className="inline-flex items-center self-start px-3 py-1 rounded-full border border-[#c9a227]/50 bg-[#faf8f4] text-xs font-semibold text-[#0b132b] hover:bg-[#0b132b] hover:text-[#eab308] cursor-pointer transition-colors"
      >
        Read Full Review →
      </button>
    </article>
  );
};

const GuestReviews = () => {
  const trackRef = useRef(null);
  const [activeReview, setActiveReview] = useState(null);

  useAutoScroll(trackRef, REVIEWS.length, 40, Boolean(activeReview));

  // Lock background page scroll (including mobile touch scroll) when review modal is open
  useEffect(() => {
    if (!activeReview) return;
    const scrollY = window.scrollY;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyPosition = document.body.style.position;
    const prevBodyTop = document.body.style.top;
    const prevBodyWidth = document.body.style.width;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevHtmlScrollBehavior = document.documentElement.style.scrollBehavior;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.documentElement.style.scrollBehavior = "auto";
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.position = prevBodyPosition;
      document.body.style.top = prevBodyTop;
      document.body.style.width = prevBodyWidth;
      window.scrollTo(0, scrollY);
      document.documentElement.style.scrollBehavior = prevHtmlScrollBehavior;
    };
  }, [activeReview]);

  // Mobile peeking state
  const [mobileIdx, setMobileIdx] = useState(0);
  const [mobilePaused, setMobilePaused] = useState(false);
  const touchStartX = useRef(0);
  const mobileResumeTimer = useRef(null);

  // Mobile auto-advance every 5000ms (paused while modal is open)
  useEffect(() => {
    if (mobilePaused || activeReview) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      setMobileIdx((i) => (i + 1) % REVIEWS.length);
    }, 5000);
    return () => {
      clearInterval(id);
      if (mobileResumeTimer.current) clearTimeout(mobileResumeTimer.current);
    };
  }, [mobilePaused, activeReview]);

  const scrollByArrow = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    if (el._scrollRaf) {
      cancelAnimationFrame(el._scrollRaf);
      el._scrollRaf = null;
    }

    const firstCard = el.firstElementChild;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 20;
    const step = firstCard ? firstCard.getBoundingClientRect().width + gap : 380;
    const copy = el.children[REVIEWS.length];
    const loop = copy && copy.offsetLeft > el.children[0].offsetLeft
      ? copy.offsetLeft - el.children[0].offsetLeft
      : 0;

    let start = el.scrollLeft;
    if (loop > 0 && direction < 0 && start < step) {
      start += loop;
      el.scrollLeft = start;
    }

    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    const target = loop > 0
      ? start + direction * step
      : Math.max(0, Math.min(max, start + direction * step));

    el.dataset.animating = "1";
    const duration = 680;
    const startTime = performance.now();
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      let nextPos = start + (target - start) * ease(progress);
      if (loop > 0 && nextPos >= loop) nextPos -= loop;
      el.scrollLeft = nextPos;
      if (progress < 1) {
        el._scrollRaf = requestAnimationFrame(tick);
      } else {
        el._scrollRaf = null;
        delete el.dataset.animating;
      }
    };
    el._scrollRaf = requestAnimationFrame(tick);
  };

  const prevMobile = () => setMobileIdx((i) => (i - 1 + REVIEWS.length) % REVIEWS.length);
  const nextMobile = () => setMobileIdx((i) => (i + 1) % REVIEWS.length);

  return (
    <section className="pt-8 pb-8 sm:py-14 bg-[#faf8f4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#a68216]">
            GUEST EXPERIENCES
          </span>
          <h2 className="font-serif-luxury text-2xl sm:text-4xl font-bold text-[#0b132b] mt-1 mb-1.5">
            What 10,000+ Happy Guests Say About Their Stay
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Verified reviews from families, couples, and business travelers.
          </p>
        </div>

        {/* Desktop Track (> 768px) — Auto-scrolls left-to-right on 1024px+ */}
        <div className="hidden md:block marquee-wrapper relative px-5">
          <button
            type="button"
            aria-label="Previous reviews"
            onClick={() => scrollByArrow(-1)}
            className="carousel-arrow-btn carousel-arrow-left -left-3"
          >
            <FaChevronLeft size={14} />
          </button>

          <div ref={trackRef} className="marquee-track md:snap-none md:scroll-auto">
            {REVIEWS.map((rev) => (
              <div key={rev.id} className="marquee-item flex">
                <ReviewCard review={rev} onReadMore={setActiveReview} />
              </div>
            ))}
            {REVIEWS.map((rev) => (
              <div key={`copy-${rev.id}`} className="marquee-item flex" aria-hidden="true">
                <ReviewCard review={rev} onReadMore={setActiveReview} />
              </div>
            ))}
          </div>

          <button
            type="button"
            aria-label="Next reviews"
            onClick={() => scrollByArrow(1)}
            className="carousel-arrow-btn carousel-arrow-right -right-3"
          >
            <FaChevronRight size={14} />
          </button>
        </div>

        {/* Mobile Center-Peeking Carousel (<= 768px) */}
        <div
          className="md:hidden relative"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
            setMobilePaused(true);
            if (mobileResumeTimer.current) clearTimeout(mobileResumeTimer.current);
          }}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - touchStartX.current;
            if (dx > 40) prevMobile();
            else if (dx < -40) nextMobile();
            mobileResumeTimer.current = setTimeout(() => setMobilePaused(false), 2500);
          }}
        >
          <button
            type="button"
            aria-label="Previous review"
            onClick={prevMobile}
            className="carousel-arrow-btn carousel-arrow-left left-0"
          >
            <FaChevronLeft size={13} />
          </button>

          <div className="mobile-stage mobile-stage-review">
            {REVIEWS.map((rev, idx) => {
              const diff = getCircularDiff(idx, mobileIdx, REVIEWS.length);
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
                <div key={rev.id} className={cls} onClick={onClick}>
                  <ReviewCard review={rev} onReadMore={setActiveReview} />
                </div>
              );
            })}
          </div>

          <button
            type="button"
            aria-label="Next review"
            onClick={nextMobile}
            className="carousel-arrow-btn carousel-arrow-right right-0"
          >
            <FaChevronRight size={13} />
          </button>
        </div>
      </div>

      {/* Full Review Modal */}
      {activeReview && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overscroll-contain"
          onClick={() => setActiveReview(null)}
        >
          <div
            className="bg-[#0b132b] text-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-[#c9a227]/50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-44">
              <img src={activeReview.image} alt={activeReview.stayTag} className="w-full h-full object-cover" />
              <button
                type="button"
                aria-label="Close review modal"
                onClick={() => setActiveReview(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
              >
                <FaTimes size={14} />
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <span
                  className="w-10 h-10 rounded-full text-white text-xs font-bold flex items-center justify-center"
                  style={{ backgroundColor: activeReview.avatarBg }}
                >
                  {activeReview.initials}
                </span>
                <div>
                  <div className="font-bold text-white">{activeReview.name}</div>
                  <div className="text-xs text-[#eab308]">
                    {activeReview.city} • {activeReview.stayTag}
                  </div>
                </div>
              </div>
              <div className="text-[#eab308] text-sm mb-3">★★★★★ Verified Guest</div>
              <p className="text-sm text-slate-200 leading-relaxed mb-5">
                &ldquo;{activeReview.quote}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => setActiveReview(null)}
                className="w-full py-2.5 rounded-xl bg-[#eab308] text-[#0b132b] font-bold text-sm cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default GuestReviews;
