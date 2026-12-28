import { useEffect } from "react";
import { Link } from "react-router-dom";

const About = () => {
  useEffect(() => {
    document.title = "About Us | Smart Hotel Management System";
  }, []);

  return (
    <div className="py-14 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[75vh]">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#a68216]">
            Our Story
          </span>
          <h1 className="font-serif-luxury text-4xl font-bold text-[#0b132b] mt-1 mb-4">
            Warm Hospitality in the Heart of Jabalpur
          </h1>
          <p className="text-slate-600 leading-relaxed mb-4">
            Located at Damoh Naka, Jabalpur, Smart Hotel offers thoughtfully designed AC, Non-AC, and Luxury rooms for families, business travelers, and tourists.
          </p>
          <p className="text-slate-600 leading-relaxed mb-6">
            With transparent pricing, 24/7 room service, power backup, CCTV security, and instant digital booking invoices, your stay is effortless from check-in to check-out.
          </p>
          <Link
            to="/rooms"
            className="inline-block bg-[#eab308] hover:bg-[#ca8a04] text-[#0b132b] font-bold px-6 py-3 rounded-full transition-colors"
          >
            Explore Our Rooms
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <img src="/img/hotel-01.jpg" alt="Hotel Courtyard" className="rounded-2xl h-60 w-full object-cover shadow" />
          <img src="/img/hotel-02.jpg" alt="AC Deluxe Room" className="rounded-2xl h-60 w-full object-cover shadow mt-6" />
        </div>
      </div>
    </div>
  );
};

export default About;
