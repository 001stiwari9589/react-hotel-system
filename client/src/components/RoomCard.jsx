import { FaHeart, FaRegHeart, FaStar, FaUserFriends, FaWifi, FaSnowflake } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useHotel } from "../context/HotelContext";

const RoomCard = ({ room, onViewDetails, bookingQuery = "" }) => {
  const navigate = useNavigate();
  const { formatPrice, isWishlisted, toggleWishlist } = useHotel();
  const wishlisted = isWishlisted(room.id);

  const handleBookNow = () => {
    const params = new URLSearchParams(bookingQuery);
    params.set("room", room.name);
    navigate(`/booking?${params.toString()}`);
  };

  return (
    <div className="room-card h-100 d-flex flex-column">
      <div className="room-card-img-wrap">
        <img
          src={room.image || "/img/hotel-01.jpg"}
          alt={room.name}
          className="room-card-img"
          loading="lazy"
        />
        <span
          className="position-absolute top-0 start-0 m-3 badge rounded-pill px-3 py-2"
          style={{ backgroundColor: "rgba(11, 19, 43, 0.85)", color: "#e0be53" }}
        >
          {room.category}
        </span>

        <button
          type="button"
          onClick={() => toggleWishlist(room.id)}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="position-absolute top-0 end-0 m-3 btn btn-sm rounded-circle bg-white shadow-sm d-flex align-items-center justify-content-center"
          style={{ width: "36px", height: "36px" }}
        >
          {wishlisted ? <FaHeart className="text-danger" /> : <FaRegHeart className="text-dark" />}
        </button>
      </div>

      <div className="p-4 d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
          <h5 className="font-serif-luxury fw-bold mb-0 text-dark">{room.name}</h5>
          <span className="d-inline-flex align-items-center gap-1 small fw-semibold text-dark flex-shrink-0">
            <FaStar className="text-gold" />
            {Number(room.rating || 4.8).toFixed(1)}
          </span>
        </div>

        <p className="text-muted small mb-3 flex-grow-1" style={{ lineHeight: 1.55 }}>
          {room.description}
        </p>

        <div className="d-flex flex-wrap gap-3 small text-muted mb-3 pb-3 border-bottom">
          <span className="d-inline-flex align-items-center gap-1">
            <FaUserFriends className="text-gold" /> Up to {room.capacity || 2} Guests
          </span>
          <span className="d-inline-flex align-items-center gap-1">
            <FaWifi className="text-gold" /> Wi-Fi
          </span>
          <span className="d-inline-flex align-items-center gap-1">
            <FaSnowflake className="text-gold" /> Climate Control
          </span>
        </div>

        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <span className="fs-5 fw-bold text-dark">{formatPrice(room.price)}</span>
            <span className="small text-muted"> / night</span>
          </div>
          {room.size && <span className="small text-muted">{room.size}</span>}
        </div>

        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-navy btn-sm flex-fill"
            onClick={() => onViewDetails?.(room)}
          >
            View Details
          </button>
          <button
            type="button"
            className="btn btn-gold btn-sm flex-fill"
            onClick={handleBookNow}
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoomCard;
