const Room = require("../models/Room");
const Booking = require("../models/Booking");

const getRooms = async (req, res, next) => {
  try {
    const { type, minPrice, maxPrice, guests, sort, search } = req.query;
    const query = {};

    if (type && type !== "All") {
      query.type = type;
    }
    if (minPrice || maxPrice) {
      query.pricePerNight = {};
      if (minPrice) query.pricePerNight.$gte = Number(minPrice);
      if (maxPrice) query.pricePerNight.$lte = Number(maxPrice);
    }
    if (guests) {
      query.capacity = { $gte: Number(guests) };
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { type: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    let sortObj = { pricePerNight: 1 };
    if (sort === "price_desc") sortObj = { pricePerNight: -1 };
    else if (sort === "rating") sortObj = { rating: -1 };
    else if (sort === "newest") sortObj = { createdAt: -1 };

    const rooms = await Room.find(query).sort(sortObj);
    res.json({ success: true, count: rooms.length, rooms });
  } catch (err) {
    next(err);
  }
};

const getRoomById = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }
    res.json({ success: true, room });
  } catch (err) {
    next(err);
  }
};

const checkAvailability = async (req, res, next) => {
  try {
    const { checkIn, checkOut, guests = 1 } = req.query;

    if (!checkIn || !checkOut) {
      return res.status(400).json({
        success: false,
        message: "Please provide both checkIn and checkOut dates",
      });
    }

    const start = new Date(checkIn);
    const end = new Date(checkOut);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({
        success: false,
        message: "Check-out date must be after check-in date",
      });
    }

    const rooms = await Room.find({
      isAvailable: true,
      capacity: { $gte: Number(guests) },
    }).sort({ pricePerNight: 1 });

    // Count overlapping active bookings per room
    const overlappingBookings = await Booking.aggregate([
      {
        $match: {
          status: { $ne: "cancelled" },
          checkIn: { $lt: end },
          checkOut: { $gt: start },
        },
      },
      {
        $group: {
          _id: "$room",
          bookedCount: { $sum: 1 },
        },
      },
    ]);

    const bookedMap = new Map(
      overlappingBookings.map((item) => [String(item._id), item.bookedCount])
    );

    const availableRooms = rooms
      .map((room) => {
        const booked = bookedMap.get(String(room._id)) || 0;
        const remaining = Math.max(0, room.totalRooms - booked);
        return {
          ...room.toObject(),
          availableCount: remaining,
        };
      })
      .filter((room) => room.availableCount > 0);

    res.json({
      success: true,
      count: availableRooms.length,
      rooms: availableRooms,
    });
  } catch (err) {
    next(err);
  }
};

const parseAmenities = (amenities) => {
  if (Array.isArray(amenities)) return amenities;
  if (typeof amenities === "string") {
    try {
      const parsed = JSON.parse(amenities);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return amenities
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean);
    }
  }
  return [];
};

const createRoom = async (req, res, next) => {
  try {
    const { name, type, description, pricePerNight, capacity, size, amenities, totalRooms, isAvailable, imageUrls } =
      req.body;

    const uploadedImages = (req.files || []).map((file) => `/uploads/${file.filename}`);
    let urlImages = [];
    if (imageUrls) {
      urlImages = Array.isArray(imageUrls)
        ? imageUrls
        : String(imageUrls)
            .split(",")
            .map((u) => u.trim())
            .filter(Boolean);
    }

    const images = [...uploadedImages, ...urlImages];
    if (images.length === 0) {
      images.push("https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200&q=80");
    }

    const room = await Room.create({
      name,
      type,
      description,
      pricePerNight: Number(pricePerNight),
      capacity: Number(capacity),
      size,
      amenities: parseAmenities(amenities),
      images,
      totalRooms: Number(totalRooms || 5),
      isAvailable: isAvailable === undefined ? true : isAvailable === "true" || isAvailable === true,
    });

    res.status(201).json({ success: true, room });
  } catch (err) {
    next(err);
  }
};

const updateRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    const { name, type, description, pricePerNight, capacity, size, amenities, totalRooms, isAvailable, imageUrls } =
      req.body;

    if (name !== undefined) room.name = name;
    if (type !== undefined) room.type = type;
    if (description !== undefined) room.description = description;
    if (pricePerNight !== undefined) room.pricePerNight = Number(pricePerNight);
    if (capacity !== undefined) room.capacity = Number(capacity);
    if (size !== undefined) room.size = size;
    if (amenities !== undefined) room.amenities = parseAmenities(amenities);
    if (totalRooms !== undefined) room.totalRooms = Number(totalRooms);
    if (isAvailable !== undefined) {
      room.isAvailable = isAvailable === "true" || isAvailable === true;
    }

    const uploadedImages = (req.files || []).map((file) => `/uploads/${file.filename}`);
    if (uploadedImages.length > 0 || imageUrls !== undefined) {
      const urlList = imageUrls
        ? Array.isArray(imageUrls)
          ? imageUrls
          : String(imageUrls)
              .split(",")
              .map((u) => u.trim())
              .filter(Boolean)
        : room.images;
      room.images = [...uploadedImages, ...urlList];
    }

    await room.save();
    res.json({ success: true, room });
  } catch (err) {
    next(err);
  }
};

const deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }
    res.json({ success: true, message: "Room deleted successfully" });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getRooms,
  getRoomById,
  checkAvailability,
  createRoom,
  updateRoom,
  deleteRoom,
};
