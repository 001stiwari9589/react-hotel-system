import { FaQuoteLeft, FaStar } from "react-icons/fa";

const REVIEWS = [
  {
    name: "Aarav Sharma",
    stay: "Luxury Royal Suite",
    rating: 5,
    comment:
      "Immaculate rooms, warm staff, and instant digital check-in. The rooftop dinner and concierge service exceeded every expectation.",
  },
  {
    name: "Priya Nair",
    stay: "Presidential Penthouse",
    rating: 5,
    comment:
      "Panoramic views from the penthouse terrace were unforgettable. Truly a five-star smart hotel experience.",
  },
  {
    name: "Vikram Malhotra",
    stay: "Executive Heritage Suite",
    rating: 5,
    comment:
      "High-speed Wi-Fi, ergonomic workspace, and chauffeur pickup made my business trip completely effortless.",
  },
];

const ReviewsSection = () => {
  return (
    <section className="py-5 bg-white border-top">
      <div className="container py-4">
        <div className="text-center mx-auto mb-5" style={{ maxWidth: "620px" }}>
          <span className="section-eyebrow">Guest Testimonials</span>
          <h2 className="display-6 fw-bold text-dark mb-2">Loved by Discerning Travelers</h2>
          <p className="text-muted mb-0">
            Verified impressions from guests who stayed at Smart Hotel &amp; Suites.
          </p>
        </div>

        <div className="row g-4">
          {REVIEWS.map((review) => (
            <div key={review.name} className="col-lg-4 col-md-6">
              <div className="luxury-card p-4 h-100 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <FaQuoteLeft className="text-gold opacity-75" size={20} />
                  <div className="text-gold small">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <FaStar key={idx} className="ms-1" />
                    ))}
                  </div>
                </div>
                <p className="text-muted small lh-lg flex-grow-1 mb-4">"{review.comment}"</p>
                <div className="border-top pt-3">
                  <div className="fw-bold text-dark small">{review.name}</div>
                  <div className="text-muted" style={{ fontSize: "0.78rem" }}>
                    Stayed in {review.stay}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;
