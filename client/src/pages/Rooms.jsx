import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaCheckCircle, FaUsers } from "react-icons/fa";
import { DEFAULT_ROOMS, ROOM_META } from "../data/roomMeta";
import { API_URL } from "../utils/api";

const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Rooms | Smart Hotel Management System";
    fetch(`${API_URL}/api/rooms`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load rooms");
        return res.json();
      })
      .then((data) => setRooms(Array.isArray(data) && data.length > 0 ? data : DEFAULT_ROOMS))
      .catch(() => {
        setRooms(DEFAULT_ROOMS);
        setError("");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[75vh]">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-[#a68216]">
          Accommodations
        </span>
        <h1 className="font-serif-luxury text-4xl font-bold text-[#0b132b] mt-1 mb-2">
          Our Rooms &amp; Tariffs
        </h1>
        <p className="text-sm text-slate-600">
          Live room tariffs directly from our hotel server. Choose your ideal room and book instantly.
        </p>
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-96 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-center text-sm">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {rooms.map((room) => {
            const meta = ROOM_META[room.id] || ROOM_META.ac;
            return (
              <div
                key={room.id}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200 hover:shadow-xl transition-all flex flex-col"
              >
                <img src={meta.image} alt={room.name} className="w-full h-56 object-cover" />
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="font-serif-luxury text-2xl font-bold text-[#0b132b]">
                      {room.name}
                    </h2>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">
                      <FaUsers className="text-[#c9a227]" /> Max {room.guests}
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 mb-4">{meta.description}</p>

                  <ul className="space-y-1.5 mb-6 text-xs text-slate-700">
                    {meta.amenities.map((a) => (
                      <li key={a} className="flex items-center gap-2">
                        <FaCheckCircle className="text-[#c9a227]" /> {a}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-2xl font-bold text-[#0b132b]">₹{room.price}</span>
                      <span className="text-xs text-slate-500"> / night</span>
                    </div>
                    <Link
                      to={`/booking?roomId=${room.id}`}
                      className="bg-[#eab308] hover:bg-[#ca8a04] text-[#0b132b] font-bold text-sm px-5 py-2.5 rounded-full transition-colors"
                    >
                      Book Room
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Rooms;
