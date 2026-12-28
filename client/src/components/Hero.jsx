import { useState } from "react";
import { Link } from "react-router-dom";
import { FaCheckCircle } from "react-icons/fa";

const Hero = () => {
  const [videoFailed, setVideoFailed] = useState(false);

  return (
    <section
      className="relative min-h-[80vh] sm:min-h-[95vh] flex items-center bg-cover bg-center text-white overflow-hidden bg-black"
      style={{ backgroundImage: "url('/img/hotel-01.jpg')" }}
    >
      {/* Neutral Dark Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/35 z-10" />

      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
          {/* Left Side */}
          <div className="lg:col-span-7 text-left">
            <span className="inline-block px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-black/50 border border-white/30 text-slate-100 text-[10px] sm:text-xs font-semibold uppercase tracking-widest mb-3 sm:mb-4">
              Welcome to Smart Hotel • Your Comfort, Our Priority
            </span>

            <h1 className="font-serif-luxury text-3xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-3 sm:mb-4 text-white">
              Relax in Refined Comfort &amp; Warm Hospitality
            </h1>

            <p className="text-sm sm:text-lg text-slate-100 mb-4 sm:mb-5 leading-relaxed max-w-xl">
              Peaceful, spotless rooms for families and business travelers—with fresh dining, fast Wi-Fi, and 24/7 care at honest rates.
            </p>

            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs sm:text-sm text-slate-200 mb-6 sm:mb-8">
              <span className="inline-flex items-center gap-1.5">
                <FaCheckCircle className="text-[#eab308]" /> Instant Confirmation
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FaCheckCircle className="text-[#eab308]" /> 24/7 Room Service
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FaCheckCircle className="text-[#eab308]" /> Best Direct Tariff
              </span>
            </div>

            <div className="flex flex-wrap gap-2.5 sm:gap-3">
              <Link
                to="/booking"
                className="bg-[#eab308] hover:bg-[#ca8a04] text-[#0b132b] text-sm sm:text-base font-bold px-5 py-2.5 sm:px-7 sm:py-3 rounded-full transition-colors shadow-lg"
              >
                Book Room
              </Link>
              <Link
                to="/rooms"
                className="border border-white/80 hover:bg-white hover:text-[#0b132b] text-white text-sm sm:text-base font-semibold px-5 py-2.5 sm:px-7 sm:py-3 rounded-full transition-colors"
              >
                Explore Rooms
              </Link>
            </div>
          </div>

          {/* Right Side: Balanced Width & Tall Video Showcase Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border-2 border-white/40 bg-black/75 shadow-2xl">
              {videoFailed ? (
                <img
                  src="/img/hotel-02.jpg"
                  alt="Smart Hotel Luxury Suite"
                  className="w-full h-52 sm:h-96 lg:h-[400px] object-cover"
                />
              ) : (
                <video
                  className="w-full h-52 sm:h-96 lg:h-[400px] object-cover"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  poster="/img/hotel-02.jpg"
                  onError={() => setVideoFailed(true)}
                >
                  <source src="/video/hero-luxury-hotel.mp4" type="video/mp4" />
                </video>
              )}
              <div className="p-4 flex items-center justify-between bg-black/85 border-t border-white/15">
                <div>
                  <div className="text-xs uppercase tracking-wider text-slate-300 font-bold">
                    Signature Stays
                  </div>
                  <div className="text-sm font-semibold text-white">
                    AC, Deluxe, Family &amp; Luxury Suites
                  </div>
                </div>
                <Link
                  to="/rooms"
                  className="text-xs font-bold text-[#0b132b] bg-[#eab308] hover:bg-[#ca8a04] px-4 py-2 rounded-full transition-colors shrink-0"
                >
                  See Tariffs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
