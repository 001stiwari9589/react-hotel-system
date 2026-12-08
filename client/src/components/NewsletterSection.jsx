import { useState } from "react";
import { FaCrown } from "react-icons/fa";
import { apiPost } from "../utils/api";
import { useHotel } from "../context/HotelContext";

const NewsletterSection = () => {
  const { showToast } = useHotel();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const data = await apiPost("/api/vip", { email: email.trim(), promoCode: "VIP10" });
      showToast(data.message || "Welcome to the VIP Club! Use code VIP10.", "success");
      setEmail("");
    } catch (err) {
      showToast(err.message || "Subscription failed.", "danger");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-5 bg-navy text-white">
      <div className="container py-3">
        <div className="row align-items-center g-4">
          <div className="col-lg-7">
            <span className="text-gold small text-uppercase fw-bold d-inline-flex align-items-center gap-2 mb-2" style={{ letterSpacing: "0.16em" }}>
              <FaCrown /> Smart Hotel VIP Club
            </span>
            <h3 className="font-serif-luxury fw-bold mb-2">
              Unlock 10% Off Your Next Luxury Escape
            </h3>
            <p className="text-white-50 small mb-0">
              Subscribe for private seasonal privileges and receive instant access to promo code <code>VIP10</code>.
            </p>
          </div>
          <div className="col-lg-5">
            <form onSubmit={handleSubmit} className="d-flex flex-column flex-sm-row gap-2">
              <input
                type="email"
                required
                className="form-control rounded-pill px-4"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button
                type="submit"
                disabled={loading}
                className="btn btn-gold px-4 flex-shrink-0"
              >
                {loading ? "Joining..." : "Get VIP10"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NewsletterSection;
