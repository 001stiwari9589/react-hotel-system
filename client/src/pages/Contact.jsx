import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  FaCheckCircle,
  FaClock,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPaperPlane,
  FaPhoneAlt,
  FaWhatsapp,
} from "react-icons/fa";
import { API_URL } from "../utils/api";
import {
  sanitizeEmail,
  sanitizeName,
  sanitizePhone,
  validateEmail,
  validateName,
  validatePhone,
} from "../utils/validation";

const Contact = () => {
  const [searchParams] = useSearchParams();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState(searchParams.get("subject") || "Room Booking Enquiry");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [mapMode, setMapMode] = useState("google");

  useEffect(() => {
    document.title = "Contact | Smart Hotel Management System";
  }, []);

  const clearFieldError = (key) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    setSent(false);

    const errors = {};
    const nameErr = validateName(name);
    if (nameErr) errors.name = nameErr;

    const phoneErr = validatePhone(phone);
    if (phoneErr) errors.phone = phoneErr;

    const emailErr = validateEmail(email, { required: false });
    if (emailErr) errors.email = emailErr;

    if (!message.trim() || message.trim().length < 5) {
      errors.message = "Please enter your message (at least 5 characters).";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          subject,
          message: message.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.field) {
          setFieldErrors((prev) => ({ ...prev, [data.field]: data.error }));
          return;
        }
        throw new Error(data.error || "Unable to send message right now.");
      }

      setSent(true);
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setServerError(err.message || "Unable to send message right now.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = encodeURIComponent(
    `Hello Smart Hotel, I have an enquiry.\nName: ${name || "Guest"}\nPhone: ${phone || "-"}\nSubject: ${subject}\nMessage: ${message || "Please share room availability details."}`
  );

  const inputBorder = (key) =>
    fieldErrors[key]
      ? "border-red-500 focus:ring-red-400 bg-red-50/30"
      : "border-slate-300 focus:ring-[#eab308]";

  return (
    <div className="py-12 sm:py-14 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[75vh]">
      <div className="text-center max-w-xl mx-auto mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-[#a68216]">
          Reach Us
        </span>
        <h1 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#0b132b] mt-1 mb-2">
          Contact Smart Hotel
        </h1>
        <p className="text-sm text-slate-600">
          Have a booking question or special request? Call, WhatsApp, or send us a message below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
        {/* Left: Hotel Details + Call / WhatsApp */}
        <div className="lg:col-span-5 bg-[#0b132b] text-white rounded-2xl p-7 sm:p-8 flex flex-col justify-between shadow-md">
          <div className="space-y-5">
            <h2 className="font-serif-luxury text-2xl font-bold text-[#c9a227]">Hotel Details</h2>

            <div className="flex items-start gap-3 text-sm">
              <FaMapMarkerAlt className="text-[#c9a227] mt-1 shrink-0" size={18} />
              <div>
                <div className="font-semibold">Address</div>
                <div className="text-slate-300">Damoh Naka, Jabalpur, Madhya Pradesh, India</div>
              </div>
            </div>

            <div className="flex items-start gap-3 text-sm">
              <FaPhoneAlt className="text-[#c9a227] mt-1 shrink-0" size={16} />
              <div>
                <div className="font-semibold">Phone &amp; WhatsApp</div>
                <a href="tel:9589018011" className="text-slate-300 hover:text-[#c9a227]">
                  +91 95890 18011
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 text-sm">
              <FaEnvelope className="text-[#c9a227] mt-1 shrink-0" size={16} />
              <div>
                <div className="font-semibold">Email</div>
                <a
                  href="mailto:001stiwari9589@gmail.com"
                  className="text-slate-300 hover:text-[#c9a227] break-all"
                >
                  001stiwari9589@gmail.com
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 text-sm">
              <FaClock className="text-[#c9a227] mt-1 shrink-0" size={16} />
              <div>
                <div className="font-semibold">Reception &amp; Timings</div>
                <div className="text-slate-300">24/7 Front Desk • Check-in 2 PM / Check-out 11 AM</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8 pt-6 border-t border-white/15">
            <a
              href="tel:9589018011"
              className="flex items-center justify-center gap-2 bg-[#eab308] hover:bg-[#ca8a04] text-[#0b132b] font-bold text-sm py-3 px-4 rounded-xl transition-colors"
            >
              <FaPhoneAlt size={14} /> Call Now
            </a>
            <a
              href={`https://wa.me/919589018011?text=${whatsappText}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm py-3 px-4 rounded-xl transition-colors"
            >
              <FaWhatsapp size={17} /> WhatsApp
            </a>
          </div>
        </div>

        {/* Right: Contact / Enquiry Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-4"
        >
          <div>
            <h2 className="font-serif-luxury text-2xl font-bold text-[#0b132b]">
              Send Us a Message
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Fill out the form below and our team will get back to you shortly.
            </p>
          </div>

          {serverError && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-sm">
              {serverError}
            </div>
          )}

          {sent && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-medium">
                <FaCheckCircle className="text-emerald-600 shrink-0" />
                Thank you! Your enquiry has been received.
              </span>
              <a
                href={`https://wa.me/919589018011?text=${whatsappText}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-emerald-700 underline shrink-0"
              >
                Also send on WhatsApp →
              </a>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(sanitizeName(e.target.value));
                  clearFieldError("name");
                }}
                placeholder="Letters only (e.g. Rahul Sharma)"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${inputBorder("name")}`}
              />
              {fieldErrors.name && (
                <p className="text-xs text-red-600 font-medium mt-1">{fieldErrors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                Mobile Number (10 Digits) *
              </label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => {
                  setPhone(sanitizePhone(e.target.value));
                  clearFieldError("phone");
                }}
                placeholder="10-digit mobile number"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${inputBorder("phone")}`}
              />
              {fieldErrors.phone && (
                <p className="text-xs text-red-600 font-medium mt-1">{fieldErrors.phone}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                Email Address (Optional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(sanitizeEmail(e.target.value));
                  clearFieldError("email");
                }}
                placeholder="you@gmail.com"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${inputBorder("email")}`}
              />
              {fieldErrors.email && (
                <p className="text-xs text-red-600 font-medium mt-1">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                Enquiry Type
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#eab308]"
              >
                <option value="Room Booking Enquiry">Room Booking Enquiry</option>
                <option value="Rooftop Fine Dining">Rooftop Fine Dining</option>
                <option value="Grand Banquet & Wedding Hall">Grand Banquet &amp; Wedding Hall</option>
                <option value="Ayurvedic Spa & Wellness">Ayurvedic Spa &amp; Wellness</option>
                <option value="24/7 Airport Transfer">24/7 Airport Transfer</option>
                <option value="Conference & Boardroom">Conference &amp; Boardroom</option>
                <option value="Group / Family Stay">Group / Family Stay</option>
                <option value="Billing & Cancellation Support">Billing &amp; Cancellation Support</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
              Message *
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                clearFieldError("message");
              }}
              placeholder="Write your dates, guest count, or any question..."
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${inputBorder("message")}`}
            />
            {fieldErrors.message && (
              <p className="text-xs text-red-600 font-medium mt-1">{fieldErrors.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#eab308] hover:bg-[#ca8a04] disabled:opacity-60 text-[#0b132b] font-bold px-8 py-3 rounded-xl transition-colors cursor-pointer"
          >
            <FaPaperPlane size={13} />
            {submitting ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>

      {/* Full-Width Map */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif-luxury text-lg font-bold text-[#0b132b]">
              Find Us at Damoh Naka, Jabalpur
            </h3>
            <p className="text-xs text-slate-500">Damoh Naka, Jabalpur, Madhya Pradesh, India</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMapMode("google")}
              className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                mapMode === "google"
                  ? "bg-[#0b132b] text-[#eab308]"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Google Map
            </button>
            <button
              type="button"
              onClick={() => setMapMode("osm")}
              className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                mapMode === "osm"
                  ? "bg-[#0b132b] text-[#eab308]"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Street Map
            </button>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Damoh+Naka+Jabalpur+Madhya+Pradesh"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-bold text-[#a68216] hover:text-[#0b132b] underline ml-1"
            >
              Open in Google Maps →
            </a>
          </div>
        </div>
        {mapMode === "google" ? (
          <iframe
            title="Smart Hotel Location - Damoh Naka, Jabalpur"
            src="https://www.google.com/maps?q=Damoh+Naka,+Jabalpur,+Madhya+Pradesh&z=15&output=embed"
            className="w-full h-[340px] sm:h-[400px] border-0 block bg-slate-100"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        ) : (
          <iframe
            title="Smart Hotel Street Map - Damoh Naka, Jabalpur"
            src="https://www.openstreetmap.org/export/embed.html?bbox=79.932%2C23.158%2C79.963%2C23.178&layer=mapnik&marker=23.1683%2C79.9476"
            className="w-full h-[340px] sm:h-[400px] border-0 block bg-slate-100"
            allowFullScreen
          />
        )}
      </div>
    </div>
  );
};

export default Contact;
