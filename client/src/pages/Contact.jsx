import { useEffect, useState } from "react";
import { FaEnvelope, FaMapMarkerAlt, FaPaperPlane, FaPhoneAlt } from "react-icons/fa";
import { useHotel } from "../context/HotelContext";
import { apiPost } from "../utils/api";

const Contact = () => {
  const { showToast } = useHotel();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = "Contact Concierge | Smart Hotel & Suites";
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiPost("/api/contact", form);
      showToast(res.message || "Enquiry sent!", res.emailSent ? "success" : "info");
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err) {
      showToast(err.message || "Failed to submit enquiry.", "danger");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ paddingTop: "96px" }} className="pb-5 bg-ivory min-vh-100">
      <div className="container py-4">
        <div className="text-center mx-auto mb-5" style={{ maxWidth: "620px" }}>
          <span className="section-eyebrow">24x7 Concierge</span>
          <h1 className="display-5 fw-bold text-dark mb-2">Contact &amp; Enquiries</h1>
          <p className="text-muted mb-0">
            Have a special request, group booking, or airport transfer question? Our team is here around the clock.
          </p>
        </div>

        <div className="row g-4">
          <div className="col-lg-5">
            <div className="luxury-card p-4 p-md-5 bg-navy text-white h-100">
              <h4 className="font-serif-luxury fw-bold text-white mb-3">Get in Touch</h4>
              <p className="small text-white-50 mb-4">
                Messages submitted here are delivered directly to our hotel management inbox.
              </p>

              <div className="d-flex flex-column gap-4 small">
                <div className="d-flex align-items-start gap-3">
                  <FaMapMarkerAlt className="text-gold mt-1 flex-shrink-0" size={18} />
                  <div>
                    <div className="fw-semibold text-white">Hotel Address</div>
                    <div className="text-white-50">Lakeview Promenade, Bhopal, MP 462001</div>
                  </div>
                </div>
                <div className="d-flex align-items-start gap-3">
                  <FaPhoneAlt className="text-gold mt-1 flex-shrink-0" size={16} />
                  <div>
                    <div className="fw-semibold text-white">Reservations Desk</div>
                    <div className="text-white-50">+91 95890 18011</div>
                  </div>
                </div>
                <div className="d-flex align-items-start gap-3">
                  <FaEnvelope className="text-gold mt-1 flex-shrink-0" size={16} />
                  <div>
                    <div className="fw-semibold text-white">Email</div>
                    <div className="text-white-50">concierge@smarthotel.in</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="luxury-card p-4 p-md-5">
              <h4 className="font-serif-luxury fw-bold text-dark mb-4">Send a Message</h4>
              <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Full Name</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Email Address</label>
                  <input
                    type="email"
                    required
                    className="form-control"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Phone (Optional)</label>
                  <input
                    type="tel"
                    className="form-control"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Subject</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Airport Transfer"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Message</label>
                  <textarea
                    rows="4"
                    required
                    className="form-control"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-gold px-4 d-inline-flex align-items-center gap-2"
                  >
                    <FaPaperPlane />
                    <span>{submitting ? "Sending..." : "Send Message"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
