const mongoose = require("mongoose");

const ROOM_TYPES = [
  "Standard",
  "Deluxe",
  "Super Deluxe",
  "Family Suite",
  "Executive Suite",
  "Presidential Suite",
];

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Room name is required"],
      trim: true,
      maxlength: [120, "Room name cannot exceed 120 characters"],
    },
    type: {
      type: String,
      required: [true, "Room type is required"],
      enum: ROOM_TYPES,
    },
    description: {
      type: String,
      required: [true, "Room description is required"],
      trim: true,
    },
    pricePerNight: {
      type: Number,
      required: [true, "Price per night (INR) is required"],
      min: [500, "Price per night must be at least ₹500"],
    },
    capacity: {
      type: Number,
      required: [true, "Guest capacity is required"],
      min: [1, "Capacity must be at least 1"],
      max: [12, "Capacity cannot exceed 12"],
    },
    size: {
      type: String,
      required: [true, "Room size is required"],
      trim: true,
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    totalRooms: {
      type: Number,
      required: [true, "Total rooms inventory is required"],
      min: [1, "Must have at least 1 room"],
      default: 5,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 4.8,
      min: 0,
      max: 5,
    },
    numReviews: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Room", roomSchema);
module.exports.ROOM_TYPES = ROOM_TYPES;
