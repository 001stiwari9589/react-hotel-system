const BrandLogo = ({ variant = "light", className = "h-10 w-auto" }) => {
  const isDark = variant === "dark";
  const primaryText = isDark ? "#ffffff" : "#0f172a";
  const accentText = isDark ? "#d4a72c" : "#b8891c";
  const subText = isDark ? "#cbd5e1" : "#475569";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 410 96"
      className={className}
      role="img"
      aria-label="SmartHotel Grand Suites"
    >
      <rect
        width="96"
        height="96"
        rx="22"
        fill="#0f172a"
        stroke={isDark ? "rgba(212, 167, 44, 0.45)" : "none"}
        strokeWidth={isDark ? "2" : "0"}
      />
      <path
        d="M24 80V44a24 24 0 0 1 48 0v36"
        fill="none"
        stroke="#d4a72c"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path d="M34 58l-3-19 10 8 7-13 7 13 10-8-3 19z" fill="#d4a72c" />
      <rect x="34" y="62" width="28" height="4" rx="2" fill="#d4a72c" />
      <path d="M18 80h60" stroke="#d4a72c" strokeWidth="5" strokeLinecap="round" />
      <text
        x="112"
        y="54"
        fontFamily="Playfair Display, Georgia, serif"
        fontSize="48"
        fontWeight="700"
        fill={primaryText}
      >
        Smart<tspan fill={accentText}>Hotel</tspan>
      </text>
      <text
        x="114"
        y="80"
        fontFamily="Inter, Arial, sans-serif"
        fontSize="15"
        fontWeight="600"
        letterSpacing="5.5"
        fill={subText}
      >
        GRAND SUITES
      </text>
    </svg>
  );
};

export default BrandLogo;
