// controller/point.controller.js
const { Point, User, Customer } = require("../models")
const Response = require("../utils/response")
const Config = require("../config/config")

class PointController {
  // Get user's points and history
  static async getUserPoints(req, res) {
    try {
      const userId = req.user.id

      // Get points
      const points = await Point.findOne({
        where: { userid: userId },
        include: [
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

      if (!points) {
        // Create initial points if not exists
        const newPoints = await Point.create({
          userid: userId,
          point: 0,
          start_date: new Date(),
          history_point: JSON.stringify([
            {
              date: new Date(),
              points: 0,
              reason: "Initial points",
            },
          ]),
        })

        return res.status(200).json(Response.success("Lấy thông tin điểm thành công", newPoints))
      }

      return res.status(200).json(Response.success("Lấy thông tin điểm thành công", points))
    } catch (error) {
      console.error("Get user points error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy thông tin điểm: " + error.message, 500))
    }
  }

  // Add points to user (admin only)
  static async addPointsToUser(req, res) {
    try {
      const { userId } = req.params
      const { points, reason } = req.body

      if (req.user.role !== Config.ROLES.ADMIN) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
      }

      // Validate input
      if (!points || points <= 0) {
        return res.status(400).json(Response.error("Số điểm phải lớn hơn 0", 400))
      }

      // Check if user exists
      const user = await User.findByPk(userId)
      if (!user) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin người dùng", 404))
      }

      // Get current points
      let pointRecord = await Point.findOne({
        where: { userid: userId },
      })

      if (!pointRecord) {
        // Create new point record if it doesn't exist
        pointRecord = await Point.create({
          userid: userId,
          point: points,
          start_date: new Date(),
          history_point: JSON.stringify([
            {
              date: new Date(),
              points: points,
              reason: reason || "Points added by admin",
            },
          ]),
        })
      } else {
        // Parse history and add new entry
        let history = []
        try {
          history = JSON.parse(pointRecord.history_point || "[]")
        } catch (error) {
          console.error("Error parsing history_point:", error)
          history = []
        }

        // Add new entry to history
        history.push({
          date: new Date(),
          points: points,
          reason: reason || "Points added by admin",
        })

        // Update points
        await pointRecord.update({
          point: pointRecord.point + points,
          history_point: JSON.stringify(history),
        })
      }

      // Get updated points
      const updatedPoints = await Point.findOne({
        where: { userid: userId },
        include: [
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

      return res.status(200).json(Response.success("Thêm điểm thành công", updatedPoints))
    } catch (error) {
      console.error("Add points error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi thêm điểm: " + error.message, 500))
    }
  }

  // Use points (for booking discounts)
  static async usePoints(req, res) {
    try {
      const userId = req.user.id
      const { points, reason } = req.body

      // Validate input
      if (!points || points <= 0) {
        return res.status(400).json(Response.error("Số điểm sử dụng phải lớn hơn 0", 400))
      }

      // Get current points
      const pointRecord = await Point.findOne({
        where: { userid: userId },
      })

      if (!pointRecord) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin điểm", 404))
      }

      // Check if user has enough points
      if (pointRecord.point < points) {
        return res.status(400).json(Response.error("Số điểm không đủ", 400))
      }

      // Parse history and add new entry
      let history = []
      try {
        history = pointRecord.history_point || []
      } catch (error) {
        console.error("Error parsing history_point:", error)
        history = []
      }

      // Add new entry to history
      history.push({
        date: new Date(),
        points: -points, // Negative for used points
        reason: reason || "Points used",
      })

      // Update points
      await pointRecord.update({
        point: pointRecord.point - points,
        history_point: JSON.stringify(history),
      })

      // Get updated points
      const updatedPoints = await Point.findOne({
        where: { userid: userId },
      })

      return res.status(200).json(Response.success("Sử dụng điểm thành công", updatedPoints))
    } catch (error) {
      console.error("Use points error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi sử dụng điểm: " + error.message, 500))
    }
  }

  // Get points history
  static async getPointsHistory(req, res) {
    try {
      const userId = req.user.id
      const { page = 1, limit = 20 } = req.query

      // Get points
      const pointRecord = await Point.findOne({
        where: { userid: userId },
      })

      if (!pointRecord) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin điểm", 404))
      }

      // Parse history
      let history = []
      try {
        history = pointRecord.history_point || []
      } catch (error) {
        console.error("Error parsing history_point:", error)
        history = []
      }

      // Sort by date (newest first)
      history.sort((a, b) => new Date(b.date) - new Date(a.date))

      // Pagination
      const startIndex = (page - 1) * limit
      const endIndex = startIndex + Number.parseInt(limit)
      const paginatedHistory = history.slice(startIndex, endIndex)

      const result = {
        current_points: pointRecord.point,
        history: paginatedHistory,
        pagination: {
          total: history.length,
          page: Number.parseInt(page),
          limit: Number.parseInt(limit),
          pages: Math.ceil(history.length / limit),
        },
      }

      return res.status(200).json(Response.success("Lấy lịch sử điểm thành công", result))
    } catch (error) {
      console.error("Get points history error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy lịch sử điểm: " + error.message, 500))
    }
  }
}

module.exports = PointController
