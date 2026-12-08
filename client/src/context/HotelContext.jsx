/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiGet, apiPost } from "../utils/api";
import { formatCurrency, getSelectedCurrency, setSelectedCurrency } from "../utils/currency";

const HotelContext = createContext(null);

const FALLBACK_ROOMS = [
  {
    id: "RM-101",
    name: "AC Deluxe Room",
    category: "AC Room",
    price: 2500,
    capacity: 2,
    size: "340 sq ft",
    rating: 4.8,
    image: "/img/hotel-01.jpg",
    amenities: ["King Bed", "High-Speed Wi-Fi", "Smart TV", "Rain Shower", "Mini Bar"],
    description:
      "Refined air-conditioned sanctuary featuring a plush king-size bed, acoustic glazing, and warm ambient lighting.",
    available: true,
  },
  {
    id: "RM-102",
    name: "Luxury Royal Suite",
    category: "Luxury Suite",
    price: 5000,
    capacity: 4,
    size: "620 sq ft",
    rating: 4.9,
    image: "/img/hotel-02.jpg",
    amenities: ["Private Balcony", "Jacuzzi", "Complimentary Breakfast", "VIP Lounge", "Butler Service"],
    description:
      "Expansive royal suite with separate living parlor, marble soaking tub, private balcony, and club lounge privileges.",
    available: true,
  },
  {
    id: "RM-103",
    name: "Presidential Penthouse",
    category: "Presidential",
    price: 7500,
    capacity: 4,
    size: "980 sq ft",
    rating: 5.0,
    image: "/img/hotel-03.jpg",
    amenities: ["Panoramic View", "Private Terrace", "Chauffeur Pickup", "Spa Bath", "24/7 Butler"],
    description:
      "Top-floor flagship penthouse offering panoramic skyline views, private dining terrace, and dedicated personal butler.",
    available: true,
  },
];

export function HotelProvider({ children }) {
  const [currency, setCurrencyState] = useState(getSelectedCurrency);
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("hotelWishlist") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [rooms, setRooms] = useState(() => {
    try {
      const cached = JSON.parse(localStorage.getItem("hotelRooms") || "[]");
      return Array.isArray(cached) && cached.length > 0 ? cached : FALLBACK_ROOMS;
    } catch {
      return FALLBACK_ROOMS;
    }
  });
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem("adminToken") || "");
  const [adminUser, setAdminUser] = useState(() => localStorage.getItem("adminUser") || "");
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const changeCurrency = useCallback((code) => {
    setSelectedCurrency(code);
    setCurrencyState(code);
  }, []);

  const formatPrice = useCallback(
    (amountInINR) => formatCurrency(amountInINR, currency),
    [currency]
  );

  const toggleWishlist = useCallback(
    (roomId) => {
      setWishlist((prev) => {
        const exists = prev.includes(roomId);
        const next = exists ? prev.filter((id) => id !== roomId) : [...prev, roomId];
        localStorage.setItem("hotelWishlist", JSON.stringify(next));
        showToast(exists ? "Removed from wishlist" : "Saved to wishlist", "info");
        return next;
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback((roomId) => wishlist.includes(roomId), [wishlist]);

  const refreshRooms = useCallback(async () => {
    setRoomsLoading(true);
    try {
      const data = await apiGet("/api/rooms");
      if (Array.isArray(data.rooms)) {
        setRooms(data.rooms);
        localStorage.setItem("hotelRooms", JSON.stringify(data.rooms));
      }
    } catch {
      // Fallback to cached/default rooms when server is offline
    } finally {
      setRoomsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiGet("/api/rooms")
      .then((data) => {
        if (active && Array.isArray(data.rooms)) {
          setRooms(data.rooms);
          localStorage.setItem("hotelRooms", JSON.stringify(data.rooms));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setRoomsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loginAdmin = useCallback(async (username, password) => {
    const data = await apiPost("/api/admin/login", { username, password });
    localStorage.setItem("adminToken", data.token);
    localStorage.setItem("adminUser", data.user?.username || username);
    setAdminToken(data.token);
    setAdminUser(data.user?.username || username);
    return data;
  }, []);

  const logoutAdmin = useCallback(() => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    setAdminToken("");
    setAdminUser("");
  }, []);

  return (
    <HotelContext.Provider
      value={{
        currency,
        changeCurrency,
        formatPrice,
        wishlist,
        toggleWishlist,
        isWishlisted,
        rooms,
        roomsLoading,
        refreshRooms,
        adminToken,
        adminUser,
        isAdmin: Boolean(adminToken),
        loginAdmin,
        logoutAdmin,
        toast,
        setToast,
        showToast,
      }}
    >
      {children}
    </HotelContext.Provider>
  );
}

export function useHotel() {
  const ctx = useContext(HotelContext);
  if (!ctx) throw new Error("useHotel must be used inside HotelProvider");
  return ctx;
}
