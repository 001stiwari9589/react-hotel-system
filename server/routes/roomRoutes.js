const express = require("express");
const {
  getRooms,
  getRoomById,
  checkAvailability,
  createRoom,
  updateRoom,
  deleteRoom,
} = require("../controllers/roomController");
const { getRoomReviews } = require("../controllers/reviewController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/", getRooms);
router.get("/availability", checkAvailability);
router.get("/:id/reviews", getRoomReviews);
router.get("/:id", getRoomById);

router.post("/", protect, adminOnly, upload.array("images", 5), createRoom);
router.put("/:id", protect, adminOnly, upload.array("images", 5), updateRoom);
router.delete("/:id", protect, adminOnly, deleteRoom);

module.exports = router;
