require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const Room = require("./models/Room");
const Booking = require("./models/Booking");
const Enquiry = require("./models/Enquiry");
const Review = require("./models/Review");

const sampleRooms = [
  {
    name: "Aurelia Classic Standard",
    type: "Standard",
    description:
      "Refined contemporary comfort with plush queen bedding, warm oak accents, workspace, and tranquil courtyard views.",
    pricePerNight: 3499,
    capacity: 2,
    size: "310 sq ft",
    amenities: ["High-Speed Wi-Fi", "Smart TV", "Rain Shower", "24/7 Room Service", "Tea & Coffee Maker", "Air Conditioning"],
    images: [
      "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1200&q=85",
      "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=1200&q=85",
    ],
    totalRooms: 8,
    rating: 4.6,
    numReviews: 1,
  },
  {
    name: "Imperial Garden Standard",
    type: "Standard",
    description:
      "Sunlit garden-facing sanctuary designed for solo travelers and couples seeking serene luxury at an approachable tariff.",
    pricePerNight: 3999,
    capacity: 2,
    size: "340 sq ft",
    amenities: ["High-Speed Wi-Fi", "Garden Balcony", "Smart TV", "Work Desk", "Air Conditioning", "Complimentary Breakfast"],
    images: [
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=1200&q=85",
      "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1200&q=85",
    ],
    totalRooms: 6,
    rating: 4.7,
    numReviews: 0,
  },
  {
    name: "Sovereign Deluxe King",
    type: "Deluxe",
    description:
      "Generously proportioned king room featuring Italian marble bath, Nespresso bar, blackout drapery, and city skyline views.",
    pricePerNight: 5499,
    capacity: 2,
    size: "420 sq ft",
    amenities: ["King Bed", "Marble Bathroom", "Nespresso Machine", "High-Speed Wi-Fi", "Complimentary Breakfast", "Mini Bar"],
    images: [
      "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=1200&q=85",
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200&q=85",
    ],
    totalRooms: 6,
    rating: 4.8,
    numReviews: 1,
  },
  {
    name: "Emerald Super Deluxe",
    type: "Super Deluxe",
    description:
      "Elevated corner retreat with panoramic floor-to-ceiling glass, lounge seating, soaking tub, and curated evening turndown service.",
    pricePerNight: 7499,
    capacity: 3,
    size: "520 sq ft",
    amenities: ["Panoramic View", "Soaking Tub", "Lounge Seating", "High-Speed Wi-Fi", "Complimentary Breakfast", "Airport Shuttle"],
    images: [
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200&q=85",
      "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=1200&q=85",
    ],
    totalRooms: 5,
    rating: 4.9,
    numReviews: 1,
  },
  {
    name: "Royal Heritage Super Deluxe",
    type: "Super Deluxe",
    description:
      "Bespoke handcrafted furnishings paired with smart room automation, mood lighting, and private terrace dining.",
    pricePerNight: 8299,
    capacity: 3,
    size: "560 sq ft",
    amenities: ["Private Terrace", "Smart Lighting", "King Bed", "Rain Shower", "Mini Bar", "24/7 Butler"],
    images: [
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200&q=85",
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200&q=85",
    ],
    totalRooms: 4,
    rating: 4.8,
    numReviews: 0,
  },
  {
    name: "Grand Aurelia Family Suite",
    type: "Family Suite",
    description:
      "Two interconnected sleeping chambers with a spacious living salon, dining nook, and kid-friendly welcome amenities.",
    pricePerNight: 10999,
    capacity: 5,
    size: "780 sq ft",
    amenities: ["2 Bedrooms", "Living Salon", "Dining Area", "Complimentary Breakfast", "High-Speed Wi-Fi", "Pool Access"],
    images: [
      "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=1200&q=85",
      "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=1200&q=85",
    ],
    totalRooms: 4,
    rating: 4.9,
    numReviews: 1,
  },
  {
    name: "Ambassador Executive Suite",
    type: "Executive Suite",
    description:
      "Tailored for business leaders and discerning travelers: private study, executive lounge privileges, and express airport chauffeur.",
    pricePerNight: 13999,
    capacity: 3,
    size: "920 sq ft",
    amenities: ["Private Study", "Executive Lounge", "Airport Chauffeur", "Jacuzzi", "Complimentary Breakfast", "24/7 Butler"],
    images: [
      "https://images.unsplash.com/photo-1591088398332-8a7791972843?w=1200&q=85",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=85",
    ],
    totalRooms: 3,
    rating: 4.9,
    numReviews: 1,
  },
  {
    name: "Crown Presidential Suite",
    type: "Presidential Suite",
    description:
      "The pinnacle of Aurelia Grand hospitality—private plunge pool, panoramic skyline terrace, formal dining room, and dedicated personal butler.",
    pricePerNight: 24999,
    capacity: 4,
    size: "1,650 sq ft",
    amenities: ["Private Plunge Pool", "Dedicated Butler", "Skyline Terrace", "Private Dining", "Spa Access", "Chauffeur Limo"],
    images: [
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=85",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=85",
    ],
    totalRooms: 2,
    rating: 5.0,
    numReviews: 0,
  },
  {
    name: "Skyline Horizon Deluxe",
    type: "Deluxe",
    description:
      "High-floor luxury room bathed in golden sunset light, featuring acoustic glazing, king bed, and artisanal bath amenities.",
    pricePerNight: 5999,
    capacity: 2,
    size: "450 sq ft",
    amenities: ["High-Floor View", "King Bed", "Smart TV", "High-Speed Wi-Fi", "Mini Bar", "Complimentary Breakfast"],
    images: [
      "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=1200&q=85",
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=1200&q=85",
    ],
    totalRooms: 5,
    rating: 4.7,
    numReviews: 0,
  },
];

async function seedDatabase() {
  await connectDB();

  console.log("Clearing existing collections...");
  await Promise.all([
    User.deleteMany({}),
    Room.deleteMany({}),
    Booking.deleteMany({}),
    Enquiry.deleteMany({}),
    Review.deleteMany({}),
  ]);

  const adminUser = await User.create({
    name: "Aurelia Hotel Admin",
    email: "admin@hotel.com",
    phone: "9589018011",
    password: "Admin@123",
    role: "admin",
  });

  const guestUser = await User.create({
    name: "Aarav Sharma",
    email: "guest@hotel.com",
    phone: "9876543210",
    password: "Guest@123",
    role: "user",
  });

  const rooms = await Room.insertMany(sampleRooms);

  // Sample reviews (5 reviews)
  const reviewData = [
    {
      user: guestUser._id,
      room: rooms[0]._id,
      rating: 5,
      comment: "Immaculate rooms, warm staff, and seamless check-in experience. Truly worth every rupee!",
    },
    {
      user: guestUser._id,
      room: rooms[2]._id,
      rating: 5,
      comment: "The Sovereign Deluxe King has the most comfortable bed and a gorgeous marble bathroom.",
    },
    {
      user: guestUser._id,
      room: rooms[3]._id,
      rating: 5,
      comment: "Panoramic sunset views from the Emerald Super Deluxe were unforgettable.",
    },
    {
      user: guestUser._id,
      room: rooms[5]._id,
      rating: 5,
      comment: "Booked the Family Suite for our anniversary trip—spacious, quiet, and wonderful breakfast.",
    },
    {
      user: guestUser._id,
      room: rooms[6]._id,
      rating: 5,
      comment: "Executive lounge access and chauffeur pickup made my business trip effortless.",
    },
  ];
  await Review.insertMany(reviewData);

  // Sample bookings across recent months for admin analytics
  const now = new Date();
  const makeDateOffset = (daysOffset) => {
    const d = new Date(now);
    d.setDate(d.getDate() + daysOffset);
    return d;
  };

  const sampleBookings = [
    {
      bookingId: "HTL-2026-0001",
      user: guestUser._id,
      room: rooms[2]._id,
      guestName: "Aarav Sharma",
      guestEmail: "guest@hotel.com",
      guestPhone: "9876543210",
      guestAddress: "14 MG Road, Indore, MP",
      checkIn: makeDateOffset(5),
      checkOut: makeDateOffset(8),
      nights: 3,
      guests: 2,
      specialRequests: "High floor room with early check-in if possible.",
      priceBreakdown: { subtotal: 16497, gst: 1980, total: 18477 },
      status: "confirmed",
      paymentStatus: "paid",
      createdAt: makeDateOffset(-35),
    },
    {
      bookingId: "HTL-2026-0002",
      user: null,
      room: rooms[6]._id,
      guestName: "Priya Nair",
      guestEmail: "priya.nair@example.com",
      guestPhone: "9820112233",
      guestAddress: "Bandra West, Mumbai, MH",
      checkIn: makeDateOffset(10),
      checkOut: makeDateOffset(12),
      nights: 2,
      guests: 2,
      specialRequests: "Airport pickup at 2 PM.",
      priceBreakdown: { subtotal: 27998, gst: 3360, total: 31358 },
      status: "confirmed",
      paymentStatus: "paid",
      createdAt: makeDateOffset(-15),
    },
    {
      bookingId: "HTL-2026-0003",
      user: null,
      room: rooms[5]._id,
      guestName: "Vikram Malhotra",
      guestEmail: "vikram.m@example.com",
      guestPhone: "9811223344",
      guestAddress: "Sector 18, Gurugram, HR",
      checkIn: makeDateOffset(-10),
      checkOut: makeDateOffset(-7),
      nights: 3,
      guests: 4,
      specialRequests: "Extra baby cot needed.",
      priceBreakdown: { subtotal: 32997, gst: 3960, total: 36957 },
      status: "completed",
      paymentStatus: "paid",
      createdAt: makeDateOffset(-20),
    },
  ];
  await Booking.insertMany(sampleBookings);

  await Enquiry.insertMany([
    {
      name: "Rohan Verma",
      email: "rohan.verma@example.com",
      phone: "9988776655",
      subject: "Corporate Retreat Group Booking",
      message: "Looking to book 10 Deluxe rooms for a 3-day leadership summit next month.",
      status: "new",
    },
    {
      name: "Ananya Iyer",
      email: "ananya.iyer@example.com",
      phone: "9765432109",
      subject: "Wedding Reception Venue",
      message: "Could you share banquet and Presidential Suite packages for December?",
      status: "replied",
    },
  ]);

  console.log("Seed complete!");
  console.log(`  Admin Login: ${adminUser.email} / Admin@123`);
  console.log(`  Guest Login: ${guestUser.email} / Guest@123`);
  console.log(`  Seeded ${rooms.length} rooms, ${reviewData.length} reviews, ${sampleBookings.length} bookings.`);
  await mongoose.disconnect();
}

seedDatabase().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
