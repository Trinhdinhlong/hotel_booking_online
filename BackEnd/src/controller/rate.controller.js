// controller/rate.controller.js
const { Rate, Hotel, User, Customer, sequelize } = require("../models")
const Response = require("../utils/response")
const Config = require("../config/config")

class RateController {
  // Create hotel review
  static async createReview(req, res) {
    try {
      const { hotelId } = req.params
      const { rating, comment } = req.body
      const userId = req.user.id

      // Validate input
      if (!rating) {
        return res.status(400).json(Response.error("Vui lòng cung cấp đánh giá", 400))
      }

      // Validate rating range (1-5)
      if (rating < 1 || rating > 5) {
        return res.status(400).json(Response.error("Đánh giá phải từ 1 đến 5 sao", 400))
      }

      // Check if hotel exists
      const hotel = await Hotel.findByPk(hotelId)
      if (!hotel) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin khách sạn", 404))
      }

      // Check if user already reviewed this hotel
      const existingReview = await Rate.findOne({
        where: { hotelid: hotelId, userid: userId },
      })

      if (existingReview) {
        return res.status(400).json(Response.error("Bạn đã đánh giá khách sạn này rồi", 400))
      }

      // Create review
      const review = await Rate.create({
        hotelid: hotelId,
        userid: userId,
        rating: rating,
        comment: comment || null,
      })

      // Get review with user info
      const reviewWithUser = await Rate.findByPk(review.id, {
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

      return res.status(201).json(Response.success("Tạo đánh giá thành công", reviewWithUser))
    } catch (error) {
      console.error("Create review error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi tạo đánh giá: " + error.message, 500))
    }
  }

  // Update review
  static async updateReview(req, res) {
    try {
      const { reviewId } = req.params
      const { rating, comment } = req.body
      const userId = req.user.id

      // Get review
      const review = await Rate.findByPk(reviewId)
      if (!review) {
        return res.status(404).json(Response.error("Không tìm thấy đánh giá", 404))
      }

      // Check if user owns the review
      if (review.userid !== userId && req.user.role !== Config.ROLES.ADMIN) {
        return res.status(403).json(Response.error("Bạn không có quyền sửa đánh giá này", 403))
      }

      // Validate rating if provided
      if (rating && (rating < 1 || rating > 5)) {
        return res.status(400).json(Response.error("Đánh giá phải từ 1 đến 5 sao", 400))
      }

      // Update review
      const updateData = {}
      if (rating) updateData.rating = rating
      if (comment !== undefined) updateData.comment = comment

      await review.update(updateData)

      // Get updated review with user info
      const updatedReview = await Rate.findByPk(reviewId, {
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

      return res.status(200).json(Response.success("Cập nhật đánh giá thành công", updatedReview))
    } catch (error) {
      console.error("Update review error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi cập nhật đánh giá: " + error.message, 500))
    }
  }

  // Delete review
  static async deleteReview(req, res) {
    try {
      const { reviewId } = req.params
      const userId = req.user.id

      // Get review
      const review = await Rate.findByPk(reviewId)
      if (!review) {
        return res.status(404).json(Response.error("Không tìm thấy đánh giá", 404))
      }

      // Check if user owns the review
      if (review.userid !== userId && req.user.role !== Config.ROLES.ADMIN) {
        return res.status(403).json(Response.error("Bạn không có quyền xóa đánh giá này", 403))
      }

      // Delete review
      await review.destroy()

      return res.status(200).json(Response.success("Xóa đánh giá thành công"))
    } catch (error) {
      console.error("Delete review error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi xóa đánh giá: " + error.message, 500))
    }
  }

  // Get hotel reviews
  static async getHotelReviews(req, res) {
    try {
      const { hotelId } = req.params
      const { page = 1, limit = 10 } = req.query
      const offset = (page - 1) * limit

      // Check if hotel exists
      const hotel = await Hotel.findByPk(hotelId)
      if (!hotel) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin khách sạn", 404))
      }

      const { count, rows } = await Rate.findAndCountAll({
        where: { hotelid: hotelId },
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
        limit: Number.parseInt(limit),
        offset: Number.parseInt(offset),
        order: [["created_at", "DESC"]],
      })

      // Calculate average rating
      const avgRating = await Rate.findOne({
        attributes: [[sequelize.fn("AVG", sequelize.col("rating")), "average_rating"]],
        where: { hotelid: hotelId },
        raw: true,
      })

      // Get rating distribution
      const ratingDistribution = await Rate.findAll({
        attributes: ["rating", [sequelize.fn("COUNT", sequelize.col("rating")), "count"]],
        where: { hotelid: hotelId },
        group: ["rating"],
        order: [["rating", "DESC"]],
        raw: true,
      })

      const result = {
        reviews: rows,
        average_rating: Number.parseFloat(avgRating?.average_rating || 0).toFixed(1),
        total_reviews: count,
        rating_distribution: ratingDistribution,
        pagination: {
          total: count,
          page: Number.parseInt(page),
          limit: Number.parseInt(limit),
          pages: Math.ceil(count / limit),
        },
      }

      return res.status(200).json(Response.success("Lấy danh sách đánh giá thành công", result))
    } catch (error) {
      console.error("Get hotel reviews error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy danh sách đánh giá: " + error.message, 500))
    }
  }

  // Get user's reviews
  static async getUserReviews(req, res) {
    try {
      const userId = req.user.id
      const { page = 1, limit = 10 } = req.query
      const offset = (page - 1) * limit

      const { count, rows } = await Rate.findAndCountAll({
        where: { userid: userId },
        include: [
          {
            model: Hotel,
            attributes: ["id", "name", "address"],
          },
        ],
        limit: Number.parseInt(limit),
        offset: Number.parseInt(offset),
        order: [["created_at", "DESC"]],
      })

      const result = {
        reviews: rows,
        pagination: {
          total: count,
          page: Number.parseInt(page),
          limit: Number.parseInt(limit),
          pages: Math.ceil(count / limit),
        },
      }

      return res.status(200).json(Response.success("Lấy danh sách đánh giá của bạn thành công", result))
    } catch (error) {
      console.error("Get user reviews error:", error)
      return res
        .status(500)
        .json(Response.error("Đã xảy ra lỗi khi lấy danh sách đánh giá của bạn: " + error.message, 500))
    }
  }
}

module.exports = RateController
