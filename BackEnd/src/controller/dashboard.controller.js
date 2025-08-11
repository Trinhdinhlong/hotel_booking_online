// controller/dashboard.controller.js
const { User, Hotel, BookingHotel, Rate, Customer, Point, sequelize, Room } = require("../models")
const { Op } = require("sequelize")
const Response = require("../utils/response")
const Config = require("../config/config")

class DashboardController {
  // Admin Dashboard
  static async getAdminDashboard(req, res) {
    try {
      // Overview statistics
      const totalUsers = await User.count()
      const totalHotels = await Hotel.count({ where: { active: true } })
      const totalBookings = await BookingHotel.count()
      const totalRevenue = (await BookingHotel.sum("total_price")) || 0

      // Users by role
      const usersByRole = await User.findAll({
        attributes: ["roleid", [sequelize.fn("COUNT", sequelize.col("id")), "count"]],
        group: ["roleid"],
        raw: true,
      })

      // Recent bookings (last 10)
      const recentBookings = await BookingHotel.findAll({
        limit: 10,
        order: [["create_at", "DESC"]],
        include: [
          {
            model: Room,
            include: [{ model: Hotel, attributes: ["name"] }],
          },
          {
            model: User,
            attributes: ["username"],
            include: [
              {
                model: Customer,
                attributes: ["fullname"],
              },
            ],
          },
        ],
      })

      // Monthly revenue (last 12 months)
      const monthlyRevenue = await BookingHotel.findAll({
        attributes: [
          [sequelize.fn("MONTH", sequelize.col("create_at")), "month"],
          [sequelize.fn("YEAR", sequelize.col("create_at")), "year"],
          [sequelize.fn("COUNT", sequelize.col("id")), "bookings"],
          [sequelize.fn("SUM", sequelize.col("total_price")), "revenue"],
        ],
        where: {
          create_at: {
            [Op.gte]: sequelize.literal("DATE_SUB(NOW(), INTERVAL 12 MONTH)"),
          },
        },
        group: [sequelize.fn("YEAR", sequelize.col("create_at")), sequelize.fn("MONTH", sequelize.col("create_at"))],
        order: [
          [sequelize.fn("YEAR", sequelize.col("create_at")), "ASC"],
          [sequelize.fn("MONTH", sequelize.col("create_at")), "ASC"],
        ],
        raw: true,
      })

      // Top performing hotels
      const topHotels = await Hotel.findAll({
        attributes: [
          "id",
          "name",
          "address",
          [sequelize.fn("COUNT", sequelize.col("BookingHotels.id")), "total_bookings"],
          [sequelize.fn("SUM", sequelize.col("BookingHotels.total_price")), "total_revenue"],
          [sequelize.fn("AVG", sequelize.col("Rates.rating")), "average_rating"],
        ],
        include: [
          {
            model: BookingHotel,
            attributes: [],
            required: false,
            include: [
              {
                model: Room,
                attributes: [],
              },
            ],
          },
          {
            model: Rate,
            attributes: [],
            required: false,
          },
        ],
        where: { active: true },
        group: ["Hotel.id"],
        order: [[sequelize.fn("COUNT", sequelize.col("BookingHotels.id")), "DESC"]],
        limit: 10,
        raw: true,
      })

      // Recent users (last 10)
      const recentUsers = await User.findAll({
        limit: 10,
        order: [["create_at", "DESC"]],
        attributes: { exclude: ["password"] },
        include: [
          {
            model: Customer,
            attributes: ["fullname"],
          },
        ],
      })

      const dashboard = {
        overview: {
          total_users: totalUsers,
          total_hotels: totalHotels,
          total_bookings: totalBookings,
          total_revenue: totalRevenue,
        },
        users_by_role: usersByRole,
        recent_bookings: recentBookings,
        recent_users: recentUsers,
        monthly_revenue: monthlyRevenue,
        top_hotels: topHotels,
      }

      return res.status(200).json(Response.success("Lấy dashboard admin thành công", dashboard))
    } catch (error) {
      console.error("Get admin dashboard error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy dashboard admin: " + error.message, 500))
    }
  }

  // Business Dashboard
  static async getBusinessDashboard(req, res) {
    try {
      const userId = req.user.id

      // My hotels count
      const totalHotels = await Hotel.count({
        where: { userid: userId, active: true },
      })

      // Total bookings for my hotels
      const totalBookings = await BookingHotel.count({
        include: [
          {
            model: Room,
            include: [
              {
                model: Hotel,
                where: { userid: userId },
                attributes: [],
              },
            ],
            attributes: [],
          },
        ],
      })

      // Total revenue for my hotels
      const totalRevenue =
        (await BookingHotel.sum("total_price", {
          include: [
            {
              model: Room,
              include: [
                {
                  model: Hotel,
                  where: { userid: userId },
                  attributes: [],
                },
              ],
              attributes: [],
            },
          ],
        })) || 0

      // Average rating for my hotels
      const avgRating = await Rate.findOne({
        attributes: [[sequelize.fn("AVG", sequelize.col("rating")), "average_rating"]],
        include: [
          {
            model: Hotel,
            where: { userid: userId },
            attributes: [],
          },
        ],
        raw: true,
      })

      // Recent bookings for my hotels (last 10)
      const recentBookings = await BookingHotel.findAll({
        limit: 10,
        order: [["create_at", "DESC"]],
        include: [
          {
            model: Room,
            include: [
              {
                model: Hotel,
                where: { userid: userId },
                attributes: ["name"],
              },
            ],
          },
          {
            model: User,
            attributes: ["username"],
            include: [
              {
                model: Customer,
                attributes: ["fullname"],
              },
            ],
          },
        ],
      })

      // Monthly revenue for my hotels (last 12 months)
      const monthlyRevenue = await BookingHotel.findAll({
        attributes: [
          [sequelize.fn("MONTH", sequelize.col("BookingHotel.create_at")), "month"],
          [sequelize.fn("YEAR", sequelize.col("BookingHotel.create_at")), "year"],
          [sequelize.fn("COUNT", sequelize.col("BookingHotel.id")), "bookings"],
          [sequelize.fn("SUM", sequelize.col("BookingHotel.total_price")), "revenue"],
        ],
        include: [
          {
            model: Room,
            include: [
              {
                model: Hotel,
                where: { userid: userId },
                attributes: [],
              },
            ],
            attributes: [],
          },
        ],
        where: {
          create_at: {
            [Op.gte]: sequelize.literal("DATE_SUB(NOW(), INTERVAL 12 MONTH)"),
          },
        },
        group: [
          sequelize.fn("YEAR", sequelize.col("BookingHotel.create_at")),
          sequelize.fn("MONTH", sequelize.col("BookingHotel.create_at")),
        ],
        order: [
          [sequelize.fn("YEAR", sequelize.col("BookingHotel.create_at")), "ASC"],
          [sequelize.fn("MONTH", sequelize.col("BookingHotel.create_at")), "ASC"],
        ],
        raw: true,
      })

      // My hotels performance
      const hotelPerformance = await Hotel.findAll({
        attributes: [
          "id",
          "name",
          "address",
          [sequelize.fn("COUNT", sequelize.col("BookingHotels.id")), "total_bookings"],
          [sequelize.fn("SUM", sequelize.col("BookingHotels.total_price")), "total_revenue"],
          [sequelize.fn("AVG", sequelize.col("Rates.rating")), "average_rating"],
          [sequelize.fn("COUNT", sequelize.col("Rates.id")), "total_reviews"],
        ],
        where: { userid: userId, active: true },
        include: [
          {
            model: BookingHotel,
            attributes: [],
            required: false,
            include: [
              {
                model: Room,
                attributes: [],
              },
            ],
          },
          {
            model: Rate,
            attributes: [],
            required: false,
          },
        ],
        group: ["Hotel.id"],
        order: [[sequelize.fn("COUNT", sequelize.col("BookingHotels.id")), "DESC"]],
        raw: true,
      })

      // Recent reviews for my hotels
      const recentReviews = await Rate.findAll({
        limit: 10,
        order: [["created_at", "DESC"]],
        include: [
          {
            model: Hotel,
            where: { userid: userId },
            attributes: ["name"],
          },
          {
            model: User,
            attributes: ["username"],
            include: [
              {
                model: Customer,
                attributes: ["fullname"],
              },
            ],
          },
        ],
      })

      const dashboard = {
        overview: {
          total_hotels: totalHotels,
          total_bookings: totalBookings,
          total_revenue: totalRevenue,
          average_rating: Number.parseFloat(avgRating?.average_rating || 0).toFixed(1),
        },
        recent_bookings: recentBookings,
        recent_reviews: recentReviews,
        monthly_revenue: monthlyRevenue,
        hotel_performance: hotelPerformance,
      }

      return res.status(200).json(Response.success("Lấy dashboard business thành công", dashboard))
    } catch (error) {
      console.error("Get business dashboard error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy dashboard business: " + error.message, 500))
    }
  }

  // User Dashboard (simple overview)
  static async getUserDashboard(req, res) {
    try {
      const userId = req.user.id

      // Total bookings
      const totalBookings = await BookingHotel.count({
        where: { userid: userId },
      })

      // Total spent
      const totalSpent =
        (await BookingHotel.sum("total_price", {
          where: { userid: userId },
        })) || 0

      // Current points
      const pointRecord = await Point.findOne({
        where: { userid: userId },
      })

      // Recent bookings
      const recentBookings = await BookingHotel.findAll({
        where: { userid: userId },
        limit: 5,
        order: [["create_at", "DESC"]],
        include: [
          {
            model: Room,
            include: [
              {
                model: Hotel,
                attributes: ["name", "address"],
              },
            ],
          },
        ],
      })

      // My reviews
      const totalReviews = await Rate.count({
        where: { userid: userId },
      })

      const dashboard = {
        overview: {
          total_bookings: totalBookings,
          total_spent: totalSpent,
          current_points: pointRecord?.point || 0,
          total_reviews: totalReviews,
        },
        recent_bookings: recentBookings,
      }

      return res.status(200).json(Response.success("Lấy dashboard user thành công", dashboard))
    } catch (error) {
      console.error("Get user dashboard error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy dashboard user: " + error.message, 500))
    }
  }
}

module.exports = DashboardController
