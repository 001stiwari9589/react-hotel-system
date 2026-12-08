import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FaHeart, FaSearch, FaSlidersH } from "react-icons/fa";
import { useHotel } from "../context/HotelContext";
import RoomCard from "../components/RoomCard";
import RoomDetailsModal from "../components/RoomDetailsModal";

const Rooms = () => {
  const { rooms, wishlist } = useHotel();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [guestsFilter, setGuestsFilter] = useState(Number(searchParams.get("guests") || 0));
  const [sortBy, setSortBy] = useState("price_asc");
  const wishlistOnly = searchParams.get("wishlist") === "1";
  const [selectedRoom, setSelectedRoom] = useState(null);

  const checkIn = searchParams.get("checkIn") || "";
  const checkOut = searchParams.get("checkOut") || "";

  useEffect(() => {
    document.title = "Rooms & Suites | Smart Hotel & Suites";
  }, []);

  const categories = useMemo(() => {
    const cats = new Set(rooms.map((r) => r.category).filter(Boolean));
    return ["All", ...Array.from(cats)];
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    let list = [...rooms];
    if (wishlistOnly) {
      list = list.filter((r) => wishlist.includes(r.id));
    }
    if (category !== "All") {
      list = list.filter((r) => r.category === category);
    }
    if (guestsFilter > 0) {
      list = list.filter((r) => (r.capacity || 2) >= guestsFilter);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          (r.description || "").toLowerCase().includes(q) ||
          (r.category || "").toLowerCase().includes(q)
      );
    }
    if (sortBy === "price_asc") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "price_desc") list.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return list;
  }, [rooms, wishlistOnly, wishlist, category, guestsFilter, search, sortBy]);

  const bookingQuery = useMemo(() => {
    const p = new URLSearchParams();
    if (checkIn) p.set("checkIn", checkIn);
    if (checkOut) p.set("checkOut", checkOut);
    if (guestsFilter > 0) p.set("guests", String(guestsFilter));
    return p.toString();
  }, [checkIn, checkOut, guestsFilter]);

  const toggleWishlistFilter = () => {
    const next = !wishlistOnly;
    const params = new URLSearchParams(searchParams);
    if (next) params.set("wishlist", "1");
    else params.delete("wishlist");
    setSearchParams(params);
  };

  return (
    <div style={{ paddingTop: "96px" }} className="pb-5 bg-ivory min-vh-100">
      <div className="container py-4">
        <div className="text-center mx-auto mb-4" style={{ maxWidth: "660px" }}>
          <span className="section-eyebrow">Accommodations</span>
          <h1 className="display-5 fw-bold text-dark mb-2">Rooms &amp; Luxury Suites</h1>
          <p className="text-muted mb-0">
            Browse our curated collection of rooms. Filter by category, guest capacity, or saved wishlist.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="luxury-card p-3 p-md-4 mb-4">
          <div className="row g-3 align-items-end">
            <div className="col-lg-3 col-md-6">
              <label className="form-label small fw-semibold text-muted mb-1">
                <FaSearch className="text-gold me-1" /> Search
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="Search suite or feature..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="col-lg-2 col-md-6">
              <label className="form-label small fw-semibold text-muted mb-1">
                <FaSlidersH className="text-gold me-1" /> Category
              </label>
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-lg-2 col-md-4">
              <label className="form-label small fw-semibold text-muted mb-1">Min Guests</label>
              <select
                className="form-select"
                value={guestsFilter}
                onChange={(e) => setGuestsFilter(Number(e.target.value))}
              >
                <option value={0}>Any Guests</option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}+ Guests
                  </option>
                ))}
              </select>
            </div>

            <div className="col-lg-3 col-md-4">
              <label className="form-label small fw-semibold text-muted mb-1">Sort By</label>
              <select
                className="form-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>

            <div className="col-lg-2 col-md-4">
              <button
                type="button"
                onClick={toggleWishlistFilter}
                className={`btn w-100 d-flex align-items-center justify-content-center gap-2 ${
                  wishlistOnly ? "btn-gold" : "btn-outline-navy"
                }`}
              >
                <FaHeart />
                <span>Wishlist ({wishlist.length})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Rooms Grid */}
        {filteredRooms.length === 0 ? (
          <div className="luxury-card p-5 text-center">
            <h5 className="font-serif-luxury fw-bold mb-2">No matching rooms found</h5>
            <p className="text-muted small mb-3">
              Try clearing your filters or exploring all room categories.
            </p>
            <button
              type="button"
              className="btn btn-navy btn-sm"
              onClick={() => {
                setSearch("");
                setCategory("All");
                setGuestsFilter(0);
                setSearchParams({});
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {filteredRooms.map((room) => (
              <div key={room.id} className="col-lg-4 col-md-6">
                <RoomCard
                  room={room}
                  bookingQuery={bookingQuery}
                  onViewDetails={setSelectedRoom}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <RoomDetailsModal
        room={selectedRoom}
        bookingQuery={bookingQuery}
        onClose={() => setSelectedRoom(null)}
      />
    </div>
  );
};

export default Rooms;
