import { useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import { useHotel } from "../context/HotelContext";
import RoomCard from "./RoomCard";
import RoomDetailsModal from "./RoomDetailsModal";

const FeaturedRooms = () => {
  const { rooms, roomsLoading } = useHotel();
  const [selectedRoom, setSelectedRoom] = useState(null);

  const featured = [...rooms]
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 3);

  return (
    <section className="py-5 bg-ivory">
      <div className="container py-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
          <div>
            <span className="section-eyebrow">Curated Accommodations</span>
            <h2 className="display-6 fw-bold text-dark mb-1">Featured Rooms &amp; Suites</h2>
            <p className="text-muted mb-0">
              Handpicked sanctuaries crafted for serenity, style, and smart convenience.
            </p>
          </div>
          <Link to="/rooms" className="btn btn-outline-navy d-inline-flex align-items-center gap-2 align-self-start">
            <span>View All Rooms</span>
            <FaArrowRight />
          </Link>
        </div>

        {roomsLoading && rooms.length === 0 ? (
          <div className="row g-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="col-lg-4 col-md-6">
                <div className="luxury-card p-4 placeholder-glow" style={{ height: "400px" }}>
                  <div className="placeholder col-12 h-50 rounded mb-3"></div>
                  <div className="placeholder col-8 mb-2"></div>
                  <div className="placeholder col-10"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="row g-4">
            {featured.map((room) => (
              <div key={room.id} className="col-lg-4 col-md-6">
                <RoomCard room={room} onViewDetails={setSelectedRoom} />
              </div>
            ))}
          </div>
        )}
      </div>

      <RoomDetailsModal room={selectedRoom} onClose={() => setSelectedRoom(null)} />
    </section>
  );
};

export default FeaturedRooms;
