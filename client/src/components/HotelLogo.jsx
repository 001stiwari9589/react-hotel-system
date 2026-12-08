import { FaCrown } from "react-icons/fa";

const HotelLogo = ({ size = "md", darkText = false }) => {
  const boxSize = size === "lg" ? 46 : size === "sm" ? 32 : 38;
  const titleClass = size === "lg" ? "fs-4" : size === "sm" ? "fs-6" : "fs-5";

  return (
    <div className="d-inline-flex align-items-center gap-2 text-decoration-none">
      <div
        className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
        style={{
          width: `${boxSize}px`,
          height: `${boxSize}px`,
          background: "linear-gradient(135deg, #e0be53 0%, #c9a227 100%)",
          color: "#0b132b",
          boxShadow: "0 4px 12px rgba(201, 162, 39, 0.35)",
        }}
      >
        <FaCrown style={{ fontSize: `${Math.round(boxSize * 0.48)}px` }} />
      </div>
      <div className="d-flex flex-column lh-1">
        <span
          className={`font-serif-luxury fw-bold ${titleClass}`}
          style={{ color: darkText ? "#0b132b" : "#ffffff" }}
        >
          Smart<span className="text-gold">Hotel</span>
        </span>
        <span
          className="text-uppercase fw-semibold"
          style={{
            fontSize: "0.62rem",
            letterSpacing: "0.2em",
            color: darkText ? "#64748b" : "#cbd5e1",
            marginTop: "2px",
          }}
        >
          Grand Suites
        </span>
      </div>
    </div>
  );
};

export default HotelLogo;
