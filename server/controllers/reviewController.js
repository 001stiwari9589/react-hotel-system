const Review = require("../models/Review");
const Room = require("../models/Room");

const createReview = async (req, res, next) => {
  try {
    const { roomId, rating, comment } = req.body;
    if (!roomId || !rating || !comment) {
      return res.status(400).json({ success: false, message: "roomId, rating, and comment are required" });
    }

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    const review = await Review.create({
      user: req.user._id,
      room: roomId,
      rating: Number(rating),
      comment,
    });

    const stats = await Review.aggregate([
      { $match: { room: room._id } },
      { $group: { _id: "$room", avgRating: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);

    if (stats.length > 0) {
      room.rating = Number(stats[0].avgRating.toFixed(1));
      room.numReviews = stats[0].count;
      await room.save();
    }

    const populated = await Review.findById(review._id).populate("user", "name");
    res.status(201).json({ success: true, review: populated });
  } catch (err) {
    next(err);
  }
};

const getRoomReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ room: req.params.id })
      .populate("user", "name")
      .sort({ createdAt: -1 });
    res.json({ success: true, count: reviews.length, reviews });
  } catch (err) {
    next(err);
  }
};

const getFeaturedReviews = async (_req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate("user", "name")
      .populate("room", "name type")
      .sort({ rating: -1, createdAt: -1 })
      .limit(6);
    res.json({ success: true, reviews });
  } catch (err) {
    next(err);
  }
};

module.exports = { createReview, getRoomReviews, getFeaturedReviews };
