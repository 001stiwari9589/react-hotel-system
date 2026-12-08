import {
  FaCar,
  FaConciergeBell,
  FaShieldAlt,
  FaSpa,
  FaSwimmingPool,
  FaUtensils,
  FaWifi,
} from "react-icons/fa";

const AMENITIES = [
  {
    icon: FaSwimmingPool,
    title: "Heated Infinity Pool",
    desc: "Rooftop temperature-controlled pool overlooking the city skyline.",
  },
  {
    icon: FaUtensils,
    title: "24/7 Fine Dining",
    desc: "Artisanal Indian & continental cuisine served in-room or at our bistro.",
  },
  {
    icon: FaSpa,
    title: "Wellness & Spa",
    desc: "Rejuvenating Ayurvedic therapies, sauna, and private relaxation lounges.",
  },
  {
    icon: FaWifi,
    title: "Gigabit Smart Wi-Fi",
    desc: "Seamless enterprise-grade connectivity across every suite and lounge.",
  },
  {
    icon: FaCar,
    title: "Chauffeur Transfers",
    desc: "On-demand luxury sedan airport pickup and city chauffeur service.",
  },
  {
    icon: FaShieldAlt,
    title: "24x7 Concierge & Security",
    desc: "Smart keyless access, round-the-clock security, and personal butler support.",
  },
];

const AmenitiesSection = () => {
  return (
    <section id="amenities" className="py-5 bg-white border-top border-bottom">
      <div className="container py-4">
        <div className="text-center mx-auto mb-5" style={{ maxWidth: "640px" }}>
          <span className="section-eyebrow d-inline-flex align-items-center gap-1">
            <FaConciergeBell /> World-Class Facilities
          </span>
          <h2 className="display-6 fw-bold text-dark mb-2">Signature Hotel Amenities</h2>
          <p className="text-muted mb-0">
            Every stay includes thoughtful smart conveniences and five-star hospitality.
          </p>
        </div>

        <div className="row g-4">
          {AMENITIES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="col-lg-4 col-md-6">
                <div className="luxury-card p-4 h-100">
                  <div
                    className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                    style={{
                      width: "48px",
                      height: "48px",
                      backgroundColor: "rgba(201, 162, 39, 0.14)",
                      color: "#a68216",
                    }}
                  >
                    <Icon size={20} />
                  </div>
                  <h5 className="font-serif-luxury fw-bold text-dark mb-2">{item.title}</h5>
                  <p className="text-muted small mb-0 lh-lg">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default AmenitiesSection;
