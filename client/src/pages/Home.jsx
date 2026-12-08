import { useEffect } from "react";
import Hero from "../components/Hero";
import QuickBookingBar from "../components/QuickBookingBar";
import FeaturedRooms from "../components/FeaturedRooms";
import AmenitiesSection from "../components/AmenitiesSection";
import StatsSection from "../components/StatsSection";
import SpecialOffersSection from "../components/SpecialOffersSection";
import ReviewsSection from "../components/ReviewsSection";
import FaqSection from "../components/FaqSection";
import NewsletterSection from "../components/NewsletterSection";

const Home = () => {
  useEffect(() => {
    document.title = "Smart Hotel & Suites | Luxury Room Booking";
  }, []);

  return (
    <div>
      <Hero />
      <QuickBookingBar />
      <FeaturedRooms />
      <AmenitiesSection />
      <StatsSection />
      <SpecialOffersSection />
      <ReviewsSection />
      <FaqSection />
      <NewsletterSection />
    </div>
  );
};

export default Home;
