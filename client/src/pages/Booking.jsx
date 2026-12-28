import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { API_URL } from "../utils/api";
import { DEFAULT_ROOMS } from "../data/roomMeta";

const EXTRA_GUEST_FEE = 400;
const todayIST = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const addDays = (dateStr, days) => {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
};

const Booking = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [rooms, setRooms] = useState(DEFAULT_ROOMS);
  const [roomId, setRoomId] = useState(searchParams.get("roomId") || "");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const minToday = todayIST();
  const [checkIn, setCheckIn] = useState(minToday);
  const [checkOut, setCheckOut] = useState(addDays(minToday, 1));
  const [guests, setGuests] = useState(1);

  const [bookedIds, setBookedIds] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = "Book Room | Smart Hotel Management System";
    fetch(`${API_URL}/api/rooms`)
      .then((r) => {
        if (!r.ok) throw new Error("Server error");
        return r.json();
      })
      .then((data) => {
        const list = Array.isArray(data) && data.length > 0 ? data : DEFAULT_ROOMS;
        setRooms(list);
        const paramId = searchParams.get("roomId");
        if (paramId && list.some((rm) => rm.id === paramId)) {
          setRoomId(paramId);
        }
      })
      .catch(() => {
        setRooms(DEFAULT_ROOMS);
        const paramId = searchParams.get("roomId");
        if (paramId && DEFAULT_ROOMS.some((rm) => rm.id === paramId)) {
          setRoomId(paramId);
        }
      });
  }, [searchParams]);

  useEffect(() => {
    if (!checkIn || !checkOut || checkOut <= checkIn) return;
    fetch(
      `${API_URL}/api/availability?checkIn=${encodeURIComponent(checkIn)}&checkOut=${encodeURIComponent(checkOut)}`
    )
      .then((r) => (r.ok ? r.json() : { bookedRoomIds: [] }))
      .then((data) => {
        const ids = Array.isArray(data.bookedRoomIds) ? data.bookedRoomIds : [];
        setBookedIds(ids);
      })
      .catch(() => setBookedIds([]));
  }, [checkIn, checkOut]);

  const selectedRoom = useMemo(
    () => (roomId ? rooms.find((r) => r.id === roomId) || null : null),
    [rooms, roomId]
  );

  const nights = useMemo(() => {
    const diff = (Date.parse(checkOut) - Date.parse(checkIn)) / 86400000;
    return diff >= 1 ? Math.round(diff) : 0;
  }, [checkIn, checkOut]);

  const extraGuestPerNight = selectedRoom ? Math.max(0, guests - 1) * EXTRA_GUEST_FEE : 0;
  const perNightTotal = selectedRoom ? selectedRoom.price + extraGuestPerNight : 0;
  const total = nights * perNightTotal;

  const handleRoomChange = (nextId) => {
    setRoomId(nextId);
    const nextRoom = rooms.find((r) => r.id === nextId);
    if (nextRoom && guests > nextRoom.guests) {
      setGuests(nextRoom.guests);
    }
  };

  const handleCheckInChange = (val) => {
    setCheckIn(val);
    if (checkOut <= val) {
      setCheckOut(addDays(val, 1));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!selectedRoom) return setError("Please select a room.");
    if (bookedIds.includes(selectedRoom.id)) {
      return setError(`${selectedRoom.name} is already booked for ${checkIn} to ${checkOut}. Please choose another room or different dates.`);
    }
    if (!name.trim()) return setError("Please enter your full name.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Please enter a valid email address.");
    if (!/^[6-9]\d{9}$/.test(phone.trim())) return setError("Please enter a valid 10-digit mobile number.");
    if (checkIn < minToday || nights < 1) return setError("Check-out date must be after check-in date.");
    if (guests < 1 || guests > selectedRoom.guests) {
      return setError(`${selectedRoom.name} allows a maximum of ${selectedRoom.guests} guests.`);
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          roomId: selectedRoom.id,
          checkIn,
          checkOut,
          guests: Number(guests),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Booking failed. Please try again.");
        return;
      }
      navigate(`/bill/${data.code}?phone=${encodeURIComponent(data.phone)}`, {
        state: { booking: data },
      });
    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setSubmitting(false);
    }
  };

  const maxGuestsAllowed = selectedRoom ? selectedRoom.guests : 4;

  return (
    <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[75vh]">
      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-[#a68216]">
          Instant Reservation
        </span>
        <h1 className="font-serif-luxury text-4xl font-bold text-[#0b132b] mt-1">
          Book Your Room
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-5"
      >
        {error && (
          <div className="bg-red-50 border border-red-300 text-red-700 text-sm px-4 py-3 rounded-xl font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bk-room" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Select Room *
            </label>
            <select
              id="bk-room"
              value={roomId}
              onChange={(e) => handleRoomChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a227]"
            >
              <option value="">-- Select a Room --</option>
              {rooms.map((r) => {
                const isBooked = bookedIds.includes(r.id);
                return (
                  <option key={r.id} value={r.id} disabled={isBooked}>
                    {r.name} — ₹{r.price}/night {isBooked ? "(Booked for these dates)" : `(Max ${r.guests} guests)`}
                  </option>
                );
              })}
            </select>
            {selectedRoom && bookedIds.includes(selectedRoom.id) && (
              <p className="text-xs text-red-600 font-medium mt-1">
                This room is already booked for your selected dates. Please pick another room or date.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="bk-guests" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Number of Guests (Max {maxGuestsAllowed})
            </label>
            <select
              id="bk-guests"
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a227]"
            >
              {Array.from({ length: maxGuestsAllowed }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Guest" : "Guests"} {n > 1 ? `(+₹${(n - 1) * EXTRA_GUEST_FEE}/night)` : "(Base Rate)"}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bk-ci" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Check-In Date
            </label>
            <input
              id="bk-ci"
              type="date"
              min={minToday}
              value={checkIn}
              onChange={(e) => handleCheckInChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a227]"
            />
          </div>
          <div>
            <label htmlFor="bk-co" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Check-Out Date
            </label>
            <input
              id="bk-co"
              type="date"
              min={addDays(checkIn, 1)}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a227]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="bk-name" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Enter Full Name *
            </label>
            <input
              id="bk-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value.replace(/[^a-zA-Z\s.'-]/g, ""))}
              placeholder="Enter your full name"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a227]"
            />
          </div>

          <div>
            <label htmlFor="bk-email" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Enter Email Address *
            </label>
            <input
              id="bk-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value.replace(/\s/g, ""))}
              placeholder="Enter email (e.g. you@example.com)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a227]"
            />
          </div>

          <div>
            <label htmlFor="bk-phone" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Enter Mobile Number (10 digits) *
            </label>
            <input
              id="bk-phone"
              type="tel"
              maxLength={10}
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              placeholder="Enter 10-digit mobile number"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a227]"
            />
          </div>
        </div>

        {/* Live Total Box */}
        <div className="bg-[#faf8f4] border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="text-sm text-slate-700">
            {selectedRoom ? (
              <>
                <strong>{selectedRoom.name}</strong>: (₹{selectedRoom.price}
                {extraGuestPerNight > 0 ? ` + ₹${extraGuestPerNight} extra guests` : ""}) × {nights}{" "}
                {nights === 1 ? "night" : "nights"}
              </>
            ) : (
              <span>Please select a room to view the total tariff.</span>
            )}
          </div>
          <div className="text-xl font-bold text-[#0b132b]">
            Total: ₹{total.toLocaleString("en-IN")}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-[#eab308] hover:bg-[#ca8a04] disabled:opacity-60 text-[#0b132b] font-bold py-3 rounded-full transition-colors cursor-pointer"
        >
          {submitting ? "Booking..." : "Confirm & Book Room"}
        </button>
      </form>
    </div>
  );
};

export default Booking;
