import { useState } from "react";
import { Link } from "react-router-dom";
import { FaCheck, FaCopy, FaGem, FaGift, FaPercentage, FaTag } from "react-icons/fa";

const OFFERS = [
  {
    code: "LUXURY20",
    badge: "20% OFF",
    title: "Luxury Suite Experience",
    description: "Enjoy 20% instant savings on all Royal Suites and Presidential Penthouses.",
    icon: FaGem,
  },
  {
    code: "WELCOME10",
    badge: "10% OFF",
    title: "First-Stay Welcome Deal",
    description: "Get 10% off your first reservation across any room category.",
    icon: FaGift,
  },
  {
    code: "ROYAL15",
    badge: "15% OFF",
    title: "Executive Royal Special",
    description: "Save 15% on executive stays when booking two or more nights.",
    icon: FaPercentage,
  },
];

const SpecialOffersSection = () => {
  const [copiedCode, setCopiedCode] = useState("");

  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(""), 2500);
  };

  return (
    <section className="py-5 bg-ivory">
      <div className="container py-4">
        <div className="text-center mx-auto mb-5" style={{ maxWidth: "640px" }}>
          <span className="section-eyebrow d-inline-flex align-items-center gap-1">
            <FaTag /> Exclusive Privileges
          </span>
          <h2 className="display-6 fw-bold text-dark mb-2">Special Offers &amp; Promo Codes</h2>
          <p className="text-muted mb-0">
            Copy a privilege code below and apply it at checkout for instant savings.
          </p>
        </div>

        <div className="row g-4">
          {OFFERS.map((offer) => {
            const Icon = offer.icon;
            const isCopied = copiedCode === offer.code;
            return (
              <div key={offer.code} className="col-lg-4 col-md-6">
                <div className="luxury-card p-4 h-100 d-flex flex-column bg-navy text-white border-0">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div
                      className="d-inline-flex align-items-center justify-content-center rounded-circle"
                      style={{
                        width: "44px",
                        height: "44px",
                        backgroundColor: "rgba(201, 162, 39, 0.16)",
                        color: "#e0be53",
                      }}
                    >
                      <Icon size={20} />
                    </div>
                    <span className="badge rounded-pill bg-warning text-dark fw-bold px-3 py-2">
                      {offer.badge}
                    </span>
                  </div>

                  <h5 className="font-serif-luxury fw-bold text-white mb-2">{offer.title}</h5>
                  <p className="small text-white-50 mb-4 flex-grow-1">{offer.description}</p>

                  <div className="d-flex align-items-center justify-content-between gap-2 p-2 px-3 rounded-3 bg-white bg-opacity-10 mb-3">
                    <code className="text-gold fw-bold fs-6">{offer.code}</code>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-light rounded-pill px-3"
                      onClick={() => handleCopy(offer.code)}
                    >
                      {isCopied ? (
                        <>
                          <FaCheck className="me-1 text-gold" /> Copied
                        </>
                      ) : (
                        <>
                          <FaCopy className="me-1" /> Copy
                        </>
                      )}
                    </button>
                  </div>

                  <Link to={`/booking?promo=${offer.code}`} className="btn btn-gold btn-sm w-100">
                    Book with {offer.code}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default SpecialOffersSection;
