import { Link } from "react-router-dom";
import { FaArrowRight, FaStar } from "react-icons/fa";

const Hero = () => {
  return (
    <section
      className="hero-banner text-white"
      style={{ backgroundImage: "url('/img/hotel-01.jpg')" }}
    >
      <div className="container py-5 fade-in-up">
        <div className="row">
          <div className="col-lg-8">
            <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill border border-warning border-opacity-50 bg-dark bg-opacity-50 text-gold small fw-semibold mb-3">
              <FaStar />
              <span>5-Star Smart Luxury Hospitality</span>
            </div>

            <h1 className="display-3 fw-bold mb-3 lh-sm text-white">
              Where Timeless Elegance Meets <span className="text-gold">Smart Comfort</span>
            </h1>

            <p className="lead text-white-50 mb-4" style={{ maxWidth: "600px" }}>
              Discover handcrafted suites, panoramic views, and seamless digital reservations with instant email confirmation.
            </p>

            <div className="d-flex flex-wrap gap-3">
              <Link to="/rooms" className="btn btn-gold px-4 py-2.5 d-inline-flex align-items-center gap-2">
                <span>Explore Suites</span>
                <FaArrowRight />
              </Link>
              <Link to="/booking" className="btn btn-outline-light rounded-pill px-4 py-2.5 fw-semibold">
                Book Your Stay
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
