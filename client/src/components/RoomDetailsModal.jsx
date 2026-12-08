import { FaCheck, FaStar, FaTimes, FaUserFriends, FaRulerCombined } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useHotel } from "../context/HotelContext";

const RoomDetailsModal = ({ room, onClose, bookingQuery = "" }) => {
  const navigate = useNavigate();
  const { formatPrice } = useHotel();

  if (!room) return null;

  const handleBook = () => {
    const params = new URLSearchParams(bookingQuery);
    params.set("room", room.name);
    onClose();
    navigate(`/booking?${params.toString()}`);
  };

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      style={{ backgroundColor: "rgba(11, 19, 43, 0.72)", zIndex: 1055 }}
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content border-0 rounded-4 overflow-hidden shadow-lg">
          <div className="modal-header bg-navy text-white border-0 py-3 px-4">
            <div>
              <span className="text-gold small text-uppercase fw-semibold" style={{ letterSpacing: "0.14em" }}>
                {room.category}
              </span>
              <h5 className="modal-title font-serif-luxury fw-bold mb-0">{room.name}</h5>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline-light rounded-circle"
              onClick={onClose}
              aria-label="Close modal"
            >
              <FaTimes />
            </button>
          </div>

          <div className="modal-body p-0">
            <div style={{ maxHeight: "320px", overflow: "hidden" }}>
              <img
                src={room.image || "/img/hotel-01.jpg"}
                alt={room.name}
                className="w-100"
                style={{ height: "300px", objectFit: "cover" }}
              />
            </div>

            <div className="p-4">
              <div className="d-flex flex-wrap gap-4 align-items-center mb-3 pb-3 border-bottom small">
                <span className="d-inline-flex align-items-center gap-1 fw-semibold">
                  <FaStar className="text-gold" /> {Number(room.rating || 4.8).toFixed(1)} Guest Rating
                </span>
                <span className="d-inline-flex align-items-center gap-1 text-muted">
                  <FaUserFriends className="text-gold" /> Max {room.capacity || 2} Guests
                </span>
                {room.size && (
                  <span className="d-inline-flex align-items-center gap-1 text-muted">
                    <FaRulerCombined className="text-gold" /> {room.size}
                  </span>
                )}
              </div>

              <p className="text-muted lh-lg mb-4">{room.description}</p>

              <h6 className="fw-bold text-dark mb-3">Included Amenities</h6>
              <div className="row g-2 mb-3">
                {(room.amenities || ["King Bed", "High-Speed Wi-Fi", "24/7 Room Service"]).map((item, idx) => (
                  <div key={idx} className="col-sm-6">
                    <div className="d-flex align-items-center gap-2 small text-dark bg-ivory rounded-3 px-3 py-2">
                      <FaCheck className="text-gold flex-shrink-0" />
                      <span>{item}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="modal-footer bg-light border-top px-4 py-3 d-flex justify-content-between align-items-center">
            <div>
              <span className="fs-4 fw-bold text-dark">{formatPrice(room.price)}</span>
              <span className="small text-muted"> / night</span>
            </div>
            <div className="d-flex gap-2">
              <button type="button" className="btn btn-outline-secondary rounded-pill px-3" onClick={onClose}>
                Close
              </button>
              <button type="button" className="btn btn-gold px-4" onClick={handleBook}>
                Book This Suite
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomDetailsModal;
