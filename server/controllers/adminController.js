const Booking = require("../models/Booking");
const Room = require("../models/Room");
const Enquiry = require("../models/Enquiry");
const User = require("../models/User");

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const getAdminStats = async (_req, res, next) => {
  try {
    const [totalBookings, activeBookings, newEnquiries, totalUsers, rooms] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ status: { $in: ["confirmed", "completed"] } }),
      Enquiry.countDocuments({ status: "new" }),
      User.countDocuments(),
      Room.find(),
    ]);

    const revenueAgg = await Booking.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: null, totalRevenue: { $sum: "$priceBreakdown.total" } } },
    ]);
    const totalRevenue = revenueAgg[0]?.totalRevenue || 0;

    const totalInventory = rooms.reduce((sum, r) => sum + (r.totalRooms || 1), 0) || 1;
    const occupancyRate = Math.min(100, Math.round((activeBookings / totalInventory) * 100));

    // Monthly bookings & revenue for chart
    const monthlyAgg = await Booking.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      {
        $group: {
          _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
          bookings: { $sum: 1 },
          revenue: { $sum: "$priceBreakdown.total" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      { $limit: 12 },
    ]);

    const monthlyBookings = monthlyAgg.map((item) => ({
      month: `${MONTH_NAMES[item._id.month - 1]} ${String(item._id.year).slice(-2)}`,
      bookings: item.bookings,
      revenue: item.revenue,
    }));

    // Room type booking share for pie/donut chart
    const shareAgg = await Booking.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      {
        $lookup: {
          from: "rooms",
          localField: "room",
          foreignField: "_id",
          as: "roomInfo",
        },
      },
      { $unwind: "$roomInfo" },
      {
        $group: {
          _id: "$roomInfo.type",
          value: { $sum: 1 },
          revenue: { $sum: "$priceBreakdown.total" },
        },
      },
      { $sort: { value: -1 } },
    ]);

    const roomTypeShare = shareAgg.map((item) => ({
      name: item._id,
      value: item.value,
      revenue: item.revenue,
    }));

    res.json({
      success: true,
      stats: {
        totalBookings,
        activeBookings,
        totalRevenue,
        occupancyRate,
        newEnquiries,
        totalRooms: rooms.length,
        totalUsers,
        monthlyBookings,
        roomTypeShare,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAdminStats };
