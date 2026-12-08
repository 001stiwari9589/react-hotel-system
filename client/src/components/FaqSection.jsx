import { useState } from "react";
import { FaChevronDown, FaChevronUp, FaQuestionCircle } from "react-icons/fa";

const FAQS = [
  {
    id: "faq1",
    question: "What are the check-in and check-out timings?",
    answer:
      "Standard check-in is from 2:00 PM onwards, and check-out is until 11:00 AM. Early check-in or late check-out can be requested via our concierge.",
  },
  {
    id: "faq2",
    question: "Is complimentary breakfast available?",
    answer:
      "Yes, all Luxury Royal Suites, Presidential Penthouses, and Executive Heritage Suites include complimentary buffet breakfast. You can also add the Breakfast Package to any room during booking.",
  },
  {
    id: "faq3",
    question: "How can I cancel my reservation?",
    answer:
      "You can cancel your reservation anytime from the 'My Bookings' page using your Booking ID or email. Both you and our reservations desk receive an instant cancellation email.",
  },
  {
    id: "faq4",
    question: "Which currencies are supported?",
    answer:
      "You can browse room tariffs and view your invoice in INR (₹), USD ($), or EUR (€) using the currency selector in the navigation bar.",
  },
  {
    id: "faq5",
    question: "Do you offer airport pickup and drop-off?",
    answer:
      "Yes! Chauffeur airport pickup can be selected as an add-on during booking and is complimentary for Presidential Penthouse guests.",
  },
];

const FaqSection = () => {
  const [openId, setOpenId] = useState("faq1");

  return (
    <section id="faq" className="py-5 bg-ivory border-top">
      <div className="container py-4" style={{ maxWidth: "860px" }}>
        <div className="text-center mb-5">
          <span className="section-eyebrow d-inline-flex align-items-center gap-1">
            <FaQuestionCircle /> Help Center
          </span>
          <h2 className="display-6 fw-bold text-dark mb-2">Frequently Asked Questions</h2>
          <p className="text-muted mb-0">Everything you need to know before your arrival.</p>
        </div>

        <div className="d-flex flex-column gap-3">
          {FAQS.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id} className="luxury-card overflow-hidden">
                <button
                  type="button"
                  className="w-100 btn text-start p-4 d-flex justify-content-between align-items-center fw-semibold text-dark border-0 bg-white"
                  onClick={() => setOpenId(isOpen ? "" : faq.id)}
                  aria-expanded={isOpen}
                >
                  <span>{faq.question}</span>
                  {isOpen ? (
                    <FaChevronUp className="text-gold flex-shrink-0 ms-2" />
                  ) : (
                    <FaChevronDown className="text-muted flex-shrink-0 ms-2" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-muted small lh-lg border-top pt-3 bg-white">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FaqSection;
