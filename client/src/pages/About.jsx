import { useEffect } from "react";
import { Link } from "react-router-dom";
import { FaAward, FaClock, FaConciergeBell, FaShieldAlt } from "react-icons/fa";

const VALUES = [
  {
    icon: FaAward,
    title: "Five-Star Craftsmanship",
    desc: "Bespoke interiors, Egyptian cotton linens, and curated Indian hospitality.",
  },
  {
    icon: FaClock,
    title: "24/7 Smart Concierge",
    desc: "Instant digital booking, keyless suite access, and round-the-clock care.",
  },
  {
    icon: FaShieldAlt,
    title: "Trusted Privacy & Safety",
    desc: "Verified security, sanitized suites, and transparent zero-hidden-fee billing.",
  },
  {
    icon: FaConciergeBell,
    title: "Tailored Experiences",
    desc: "From airport chauffeur pickups to private dining, every detail is personalized.",
  },
];

const About = () => {
  useEffect(() => {
    document.title = "About Us | Smart Hotel & Suites";
  }, []);

  return (
    <div style={{ paddingTop: "96px" }} className="pb-5 bg-ivory min-vh-100">
      <div className="container py-4">
        <div className="row g-5 align-items-center mb-5">
          <div className="col-lg-6">
            <span className="section-eyebrow">Our Heritage</span>
            <h1 className="display-5 fw-bold text-dark mb-3">
              A Sanctuary of Warmth, Elegance &amp; Smart Luxury
            </h1>
            <p className="text-muted lh-lg mb-3">
              At Smart Hotel &amp; Suites, we blend timeless Indian hospitality with modern smart-room convenience—offering effortless online reservations, instant email confirmations, and personalized suite experiences.
            </p>
            <p className="text-muted lh-lg mb-4">
              Whether you are visiting for an executive summit, a family celebration, or a serene weekend escape, our dedicated team ensures every moment feels effortless.
            </p>
            <div className="d-flex flex-wrap gap-3">
              <Link to="/rooms" className="btn btn-navy">
                Explore Our Suites
              </Link>
              <Link to="/contact" className="btn btn-outline-navy">
                Contact Concierge
              </Link>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="row g-3">
              <div className="col-6">
                <img
                  src="/img/hotel-01.jpg"
                  alt="Smart Hotel Exterior"
                  className="img-fluid rounded-4 shadow-sm w-100"
                  style={{ height: "250px", objectFit: "cover" }}
                />
              </div>
              <div className="col-6 mt-4">
                <img
                  src="/img/hotel-02.jpg"
                  alt="Luxury Suite Interior"
                  className="img-fluid rounded-4 shadow-sm w-100"
                  style={{ height: "250px", objectFit: "cover" }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4 mt-2">
          {VALUES.map((val) => {
            const Icon = val.icon;
            return (
              <div key={val.title} className="col-md-6 col-lg-3">
                <div className="luxury-card p-4 h-100">
                  <div
                    className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                    style={{
                      width: "44px",
                      height: "44px",
                      backgroundColor: "rgba(201, 162, 39, 0.15)",
                      color: "#a68216",
                    }}
                  >
                    <Icon size={18} />
                  </div>
                  <h6 className="font-serif-luxury fw-bold text-dark mb-2">{val.title}</h6>
                  <p className="small text-muted mb-0 lh-lg">{val.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default About;
