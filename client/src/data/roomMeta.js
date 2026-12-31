export const DEFAULT_ROOMS = [
  { id: "ac", name: "AC Room", price: 2000, guests: 3, total: 1 },
  { id: "nonac", name: "Non AC Room", price: 1000, guests: 3, total: 1 },
  { id: "deluxe", name: "Deluxe King Room", price: 3200, guests: 3, total: 1 },
  { id: "executive", name: "Executive Suite", price: 4500, guests: 3, total: 1 },
  { id: "family", name: "Family Heritage Suite", price: 4200, guests: 4, total: 1 },
  { id: "honeymoon", name: "Honeymoon Pool Villa", price: 6500, guests: 2, total: 1 },
  { id: "presidential", name: "Presidential Royal Suite", price: 8500, guests: 4, total: 1 },
];

export const ROOM_META = {
  ac: {
    image: "/img/hotel-02.jpg",
    description:
      "Cool, comfortable air-conditioned room with plush bedding, high-speed Wi-Fi, smart TV, and attached modern bath.",
    amenities: ["Air Conditioning", "Free Wi-Fi", "Smart TV", "24/7 Room Service"],
  },
  nonac: {
    image: "/img/hotel-05.jpg",
    description:
      "Clean, airy budget-friendly room with ceiling fan, comfortable double bed, fresh linens, and complimentary Wi-Fi.",
    amenities: ["Ceiling Fan", "Free Wi-Fi", "Attached Bath", "Power Backup"],
  },
  deluxe: {
    image: "/img/hotel-03.jpg",
    description:
      "Plush king-size bed, city view balcony, work desk, high-speed Wi-Fi, and 24/7 room service for business & leisure.",
    amenities: ["King Size Bed", "City View Balcony", "Complimentary Breakfast", "High-Speed Wi-Fi"],
  },
  executive: {
    image: "/img/hotel-08.jpg",
    description:
      "Spacious living area, ergonomic work desk, rain shower, espresso maker, and complimentary evening refreshments.",
    amenities: ["Executive Lounge", "Work Desk", "Rain Shower", "Evening Refreshments"],
  },
  family: {
    image: "/img/hotel-04.jpg",
    description:
      "Two luxury bedrooms, kids-friendly amenities, dining corner, and private sit-out terrace for up to 4 guests.",
    amenities: ["2 Bedrooms", "Private Sit-Out", "Dining Corner", "Kids-Friendly"],
  },
  honeymoon: {
    image: "/img/hotel-01.jpg",
    description:
      "Romantic candlelit decor, private heated plunge pool, jacuzzi tub, and complimentary floating breakfast.",
    amenities: ["Private Plunge Pool", "Jacuzzi Tub", "Floating Breakfast", "Candlelit Decor"],
  },
  presidential: {
    image: "/img/hotel-06.jpg",
    description:
      "Panoramic skyline view, private dining room, spa access, airport pickup, and dedicated 24-hour butler service.",
    amenities: ["Dedicated Butler", "Airport Pickup", "Private Dining", "Spa Access"],
  },
};
