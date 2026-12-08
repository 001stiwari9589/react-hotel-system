import { FaCheckCircle, FaExclamationTriangle, FaInfoCircle, FaTimes } from "react-icons/fa";
import { useHotel } from "../context/HotelContext";

const ToastBanner = () => {
  const { toast, setToast } = useHotel();
  if (!toast) return null;

  const bgClass =
    toast.type === "danger"
      ? "bg-danger text-white"
      : toast.type === "warning"
      ? "bg-warning text-dark"
      : toast.type === "info"
      ? "bg-navy text-white"
      : "bg-success text-white";

  const Icon =
    toast.type === "danger" || toast.type === "warning"
      ? FaExclamationTriangle
      : toast.type === "info"
      ? FaInfoCircle
      : FaCheckCircle;

  return (
    <div
      className="position-fixed bottom-0 end-0 p-3 no-print"
      style={{ zIndex: 1080, maxWidth: "420px" }}
    >
      <div className={`d-flex align-items-center gap-2 px-4 py-3 rounded-4 shadow-lg ${bgClass}`}>
        <Icon className="flex-shrink-0" />
        <span className="small fw-medium flex-grow-1">{toast.message}</span>
        <button
          type="button"
          className="btn btn-sm p-0 border-0 text-reset opacity-75"
          aria-label="Close notification"
          onClick={() => setToast(null)}
        >
          <FaTimes />
        </button>
      </div>
    </div>
  );
};

export default ToastBanner;
