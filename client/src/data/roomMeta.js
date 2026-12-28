export const DEFAULT_ROOMS = [
  { id: "ac", name: "AC Room", price: 2000, guests: 3, total: 10 },
  { id: "nonac", name: "Non AC Room", price: 1000, guests: 3, total: 10 },
  { id: "deluxe", name: "Deluxe Suite", price: 3200, guests: 3, total: 8 },
  { id: "family", name: "Family Suite", price: 4200, guests: 4, total: 6 },
  { id: "executive", name: "Executive Room", price: 4500, guests: 3, total: 6 },
  { id: "luxury", name: "Luxury Room", price: 5000, guests: 4, total: 5 },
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
      "Upgraded deluxe suite with king-size bed, work desk, mini-fridge, rain shower, and peaceful courtyard view.",
    amenities: ["King Bed", "Work Desk", "Mini Fridge", "Free Wi-Fi"],
  },
  family: {
    image: "/img/hotel-04.jpg",
    description:
      "Spacious family suite with extra bedding, seating area, smart TV, and kid-friendly comfort for up to 4 guests.",
    amenities: ["Family Bedding", "Seating Area", "Air Conditioning", "Breakfast Option"],
  },
  executive: {
    image: "/img/hotel-08.jpg",
    description:
      "Designed for business travelers with ergonomic workspace, fast Wi-Fi, espresso maker, and quiet top-floor ambience.",
    amenities: ["Executive Desk", "High-Speed Wi-Fi", "Coffee Maker", "Express Check-in"],
  },
  luxury: {
    image: "/img/hotel-06.jpg",
    description:
      "Spacious flagship suite with king-size bed, sofa lounge, bathtub, complimentary breakfast, and city views.",
    amenities: ["King Bed", "Bathtub", "Breakfast Included", "24/7 Room Service"],
  },
};
