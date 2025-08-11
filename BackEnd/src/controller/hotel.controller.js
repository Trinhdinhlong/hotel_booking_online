// controller/hotel.controller.js
const {
  Hotel,
  Room,
  ImageHotel,
  Utility,
  HotelToUtility,
  Rate,
  BookingHotel,
  User,
  Customer,
  sequelize,
} = require("../models")
const { Op } = require("sequelize")
const Response = require("../utils/response")
const Config = require("../config/config")

// Thêm import multer config ở đầu file
const { uploadHotelImages } = require("../config/multer")
const fs = require("fs")
const path = require("path")

class HotelController {
  // Thêm method mới để xử lý upload ảnh
  static async uploadImages(req, res) {
    try {
      const { hotelId } = req.params

      // Get hotel
      const hotel = await Hotel.findByPk(hotelId)
      if (!hotel) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin khách sạn", 404))
      }

      // Check permissions
      if (req.user.role === Config.ROLES.BUSINESS && hotel.userid !== req.user.id) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
      }

      if (!req.files || req.files.length === 0) {
        return res.status(400).json(Response.error("Vui lòng chọn ít nhất một ảnh để upload", 400))
      }

      const uploadedImages = []

      try {
        // Save image records to database
        for (const file of req.files) {
          const imageRecord = await ImageHotel.create({
            hotelid: hotelId,
            name: file.filename,
          })
          uploadedImages.push({
            id: imageRecord.id,
            name: file.filename,
            url: `/uploads/hotels/${file.filename}`,
          })
        }

        return res.status(201).json(Response.success("Upload ảnh thành công", uploadedImages))
      } catch (error) {
        // If database save fails, delete uploaded files
        for (const file of req.files) {
          const filePath = path.join(__dirname, "../public/uploads/hotels", file.filename)
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath)
          }
        }
        throw error
      }
    } catch (error) {
      console.error("Upload hotel images error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi upload ảnh: " + error.message, 500))
    }
  }

  // Cập nhật method createHotel để hỗ trợ upload ảnh
  static async createHotel(req, res) {
    try {
      const { name, address, description, start_checkin, end_checkin, start_checkout, end_checkout, link, utilities } =
        req.body

      // Validate required fields
      if (!name || !address) {
        return res.status(400).json(Response.error("Vui lòng cung cấp đầy đủ thông tin: tên và địa chỉ khách sạn", 400))
      }

      if (req.user.role !== Config.ROLES.BUSINESS && req.user.role !== Config.ROLES.ADMIN) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
      }

      // Create hotel
      const hotel = await Hotel.create({
        name,
        address,
        description,
        start_checkin,
        end_checkin,
        start_checkout,
        end_checkout,
        link,
        userid: req.user.id,
        status: "pending", // luôn là pending khi business tạo
      })

      try {
        // Add images if uploaded
        if (req.files && req.files.length > 0) {
          for (const file of req.files) {
            await ImageHotel.create({
              hotelid: hotel.id,
              name: file.filename,
            })
          }
        }

        // Add utilities if provided (array of utility IDs)
        if (utilities && Array.isArray(utilities)) {
          for (const utilityId of utilities) {
            await HotelToUtility.create({
              hotelid: hotel.id,
              utilityid: utilityId,
            })
          }
        }

        // Get hotel with details
        const hotelWithDetails = await Hotel.findByPk(hotel.id, {
          include: [
            {
              model: ImageHotel,
              attributes: ["id", "name"],
            },
            {
              model: Utility,
              as: "Utilities",
              attributes: ["id", "name", "type", "description", "icon"],
              through: { attributes: [] },
            },
            {
              model: Room,
              where: { active: true },
              required: false,
            },
          ],
        })

        // Add image URLs
        if (hotelWithDetails.ImageHotels) {
          hotelWithDetails.ImageHotels = hotelWithDetails.ImageHotels.map((img) => ({
            ...img.toJSON(),
            url: `/uploads/hotels/${img.name}`,
          }))
        }

        return res.status(201).json(Response.success("Tạo khách sạn mới thành công", hotelWithDetails))
      } catch (error) {
        // If anything fails after hotel creation, delete uploaded files
        if (req.files && req.files.length > 0) {
          for (const file of req.files) {
            const filePath = path.join(__dirname, "../public/uploads/hotels", file.filename)
            if (fs.existsSync(filePath)) {
              fs.unlinkSync(filePath)
            }
          }
        }
        throw error
      }
    } catch (error) {
      console.error("Create hotel error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi tạo khách sạn mới: " + error.message, 500))
    }
  }

  // Get all hotels (public - chỉ lấy hotel đã duyệt)
  static async getAllApprovedHotels(req, res) {
    try {
      const { page = 1, limit = 10, name, address } = req.query
      const offset = (page - 1) * limit

      const whereClause = { active: true, status: "approved" }

      if (name) {
        whereClause.name = { [Op.like]: `%${name}%` }
      }
      if (address) {
        whereClause.address = { [Op.like]: `%${address}%` }
      }

      const { count, rows } = await Hotel.findAndCountAll({
        where: whereClause,
        limit: Number.parseInt(limit),
        offset: Number.parseInt(offset),
        include: [
          {
            model: User,
            attributes: ["username"],
            include: [{ model: Customer, attributes: ["fullname"] }],
          },
          {
            model: ImageHotel,
            attributes: ["id", "name"],
            limit: 1,
          },
          {
            model: Utility,
            as: "Utilities",
            attributes: ["id", "name", "type", "icon"],
            through: { attributes: [] },
          },
        ],
      })

      // Calculate ratings for each hotel
      const hotelsWithRatings = await Promise.all(
        rows.map(async (hotel) => {
          const avgRating = await Rate.findOne({
            attributes: [[sequelize.fn("AVG", sequelize.col("rating")), "average_rating"]],
            where: { hotelid: hotel.id },
            raw: true,
          })

          const totalReviews = await Rate.count({
            where: { hotelid: hotel.id },
          })

          // Get rating distribution
          const ratingDistribution = await Rate.findAll({
            attributes: ["rating", [sequelize.fn("COUNT", sequelize.col("rating")), "count"]],
            where: { hotelid: hotel.id },
            group: ["rating"],
            order: [["rating", "DESC"]],
            raw: true,
          })

          const hotelData = hotel.toJSON()
          hotelData.average_rating = Number.parseFloat(avgRating?.average_rating || 0).toFixed(1)
          hotelData.total_reviews = totalReviews
          hotelData.rating_distribution = ratingDistribution

          if (hotelData.ImageHotels) {
            hotelData.ImageHotels = hotelData.ImageHotels.map((img) => ({
              ...img,
              url: `/uploads/hotels/${img.name}`,
            }))
          }

          return hotelData
        }),
      )

      const result = {
        hotels: hotelsWithRatings,
        pagination: {
          total: count,
          page: Number.parseInt(page),
          limit: Number.parseInt(limit),
          pages: Math.ceil(count / limit),
        },
      }

      return res.status(200).json(Response.success("Lấy danh sách khách sạn thành công", result))
    } catch (error) {
      console.error("Get all approved hotels error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy danh sách khách sạn: " + error.message, 500))
    }
  }

  // Get hotel by ID
  static async getHotelById(req, res) {
    try {
      const { hotelId } = req.params

      const hotel = await Hotel.findByPk(hotelId, {
        include: [
          {
            model: ImageHotel,
            attributes: ["id", "name"],
          },
          {
            model: Utility,
            as: "Utilities",
            attributes: ["id", "name", "type", "description", "icon"],
            through: { attributes: [] },
          },
          {
            model: Room,
            where: { active: true },
            required: false,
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

      if (!hotel) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin khách sạn", 404))
      }

      // Get average rating
      const avgRating = await Rate.findOne({
        attributes: [[sequelize.fn("AVG", sequelize.col("rating")), "average_rating"]],
        where: { hotelid: hotelId },
        raw: true,
      })

      // Get total reviews count
      const totalReviews = await Rate.count({
        where: { hotelid: hotelId },
      })

      // Get rating distribution
      const ratingDistribution = await Rate.findAll({
        attributes: ["rating", [sequelize.fn("COUNT", sequelize.col("rating")), "count"]],
        where: { hotelid: hotelId },
        group: ["rating"],
        order: [["rating", "DESC"]],
        raw: true,
      })

      // Get recent reviews
      const recentReviews = await Rate.findAll({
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
        order: [["created_at", "DESC"]],
        limit: 5,
      })

      const hotelData = hotel.toJSON()
      hotelData.average_rating = Number.parseFloat(avgRating?.average_rating || 0).toFixed(1)
      hotelData.total_reviews = totalReviews
      hotelData.rating_distribution = ratingDistribution
      hotelData.recent_reviews = recentReviews

      if (hotelData.ImageHotels) {
        hotelData.ImageHotels = hotelData.ImageHotels.map((img) => ({
          ...img,
          url: `/uploads/hotels/${img.name}`,
        }))
      }

      return res.status(200).json(Response.success("Lấy thông tin khách sạn thành công", hotelData))
    } catch (error) {
      console.error("Get hotel by ID error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy thông tin khách sạn: " + error.message, 500))
    }
  }

  // Add utility to hotel
  static async addHotelUtility(req, res) {
    try {
      const { hotelId } = req.params
      const { utilityId } = req.body

      // Get hotel
      const hotel = await Hotel.findByPk(hotelId)

      if (!hotel) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin khách sạn", 404))
      }

      // Check permissions
      if (req.user.role === Config.ROLES.BUSINESS && hotel.userid !== req.user.id) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
      }

      // Check if utility exists
      const utility = await Utility.findByPk(utilityId)
      if (!utility) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin tiện ích", 404))
      }

      // Check if association already exists
      const existingAssociation = await HotelToUtility.findOne({
        where: { hotelid: hotelId, utilityid: utilityId },
      })

      if (existingAssociation) {
        return res.status(400).json(Response.error("Tiện ích này đã được thêm vào khách sạn", 400))
      }

      // Add utility to hotel
      await HotelToUtility.create({
        hotelid: hotelId,
        utilityid: utilityId,
      })

      return res.status(201).json(Response.success("Thêm tiện ích khách sạn thành công"))
    } catch (error) {
      console.error("Add hotel utility error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi thêm tiện ích khách sạn: " + error.message, 500))
    }
  }

  // Remove utility from hotel
  static async removeHotelUtility(req, res) {
    try {
      const { hotelId, utilityId } = req.params

      // Get hotel
      const hotel = await Hotel.findByPk(hotelId)

      if (!hotel) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin khách sạn", 404))
      }

      // Check permissions
      if (req.user.role === Config.ROLES.BUSINESS && hotel.userid !== req.user.id) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
      }

      // Remove utility from hotel
      const deleted = await HotelToUtility.destroy({
        where: { hotelid: hotelId, utilityid: utilityId },
      })

      if (!deleted) {
        return res.status(404).json(Response.error("Không tìm thấy liên kết tiện ích với khách sạn", 404))
      }

      return res.status(200).json(Response.success("Xóa tiện ích khách sạn thành công"))
    } catch (error) {
      console.error("Remove hotel utility error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi xóa tiện ích khách sạn: " + error.message, 500))
    }
  }

  // Get all utilities
  static async getAllUtilities(req, res) {
    try {
      const utilities = await Utility.findAll({
        order: [
          ["type", "ASC"],
          ["name", "ASC"],
        ],
      })

      return res.status(200).json(Response.success("Lấy danh sách tiện ích thành công", utilities))
    } catch (error) {
      console.error("Get all utilities error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy danh sách tiện ích: " + error.message, 500))
    }
  }

  // Update hotel (business owner or admin only)
  static async updateHotel(req, res) {
    try {
      const { hotelId } = req.params
      const { name, address, description, start_checkin, end_checkin, start_checkout, end_checkout, link } = req.body

      // Get hotel
      const hotel = await Hotel.findByPk(hotelId)

      if (!hotel) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin khách sạn", 404))
      }

      // Check permissions
      if (req.user.role === Config.ROLES.BUSINESS && hotel.userid !== req.user.id) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
      }

      // Update hotel
      const hotelData = {}
      if (name) hotelData.name = name
      if (address) hotelData.address = address
      if (description !== undefined) hotelData.description = description
      if (start_checkin) hotelData.start_checkin = start_checkin
      if (end_checkin) hotelData.end_checkin = end_checkin
      if (start_checkout) hotelData.start_checkout = start_checkout
      if (end_checkout) hotelData.end_checkout = end_checkout
      if (link !== undefined) hotelData.link = link

      await hotel.update(hotelData)

      // Get updated hotel
      const updatedHotel = await Hotel.findByPk(hotelId, {
        include: [
          {
            model: ImageHotel,
            attributes: ["id", "name"],
          },
          {
            model: Utility,
            as: "Utilities",
            attributes: ["id", "name", "type", "description", "icon"],
            through: { attributes: [] },
          },
          {
            model: Room,
            where: { active: true },
            required: false,
          },
        ],
      })

      return res.status(200).json(Response.success("Cập nhật thông tin khách sạn thành công", updatedHotel))
    } catch (error) {
      console.error("Update hotel error:", error)
      return res
        .status(500)
        .json(Response.error("Đã xảy ra lỗi khi cập nhật thông tin khách sạn: " + error.message, 500))
    }
  }

  // Delete hotel (business owner or admin only)
  static async deleteHotel(req, res) {
    try {
      const { hotelId } = req.params

      // Get hotel
      const hotel = await Hotel.findByPk(hotelId)

      if (!hotel) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin khách sạn", 404))
      }

      // Check permissions
      if (req.user.role === Config.ROLES.BUSINESS && hotel.userid !== req.user.id) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
      }

      // Delete hotel (soft delete)
      await hotel.update({ active: false })

      return res.status(200).json(Response.success("Xóa khách sạn thành công"))
    } catch (error) {
      console.error("Delete hotel error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi xóa khách sạn: " + error.message, 500))
    }
  }

  // Add hotel image
  static async addHotelImage(req, res) {
    try {
      const { hotelId } = req.params
      const { image } = req.body

      // Get hotel
      const hotel = await Hotel.findByPk(hotelId)

      if (!hotel) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin khách sạn", 404))
      }

      // Check permissions
      if (req.user.role === Config.ROLES.BUSINESS && hotel.userid !== req.user.id) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
      }

      // Add image
      const newImage = await ImageHotel.create({
        hotelid: hotelId,
        name: image,
      })

      return res.status(201).json(Response.success("Thêm hình ảnh khách sạn thành công", newImage))
    } catch (error) {
      console.error("Add hotel image error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi thêm hình ảnh khách sạn: " + error.message, 500))
    }
  }

  // Cập nhật method deleteHotelImage để xóa file thực tế
  static async deleteHotelImage(req, res) {
    try {
      const { imageId } = req.params

      // Get image
      const image = await ImageHotel.findByPk(imageId)

      if (!image) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin hình ảnh", 404))
      }

      // Get hotel
      const hotel = await Hotel.findByPk(image.hotelid)

      // Check permissions
      if (req.user.role === Config.ROLES.BUSINESS && hotel.userid !== req.user.id) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
      }

      // Delete file from filesystem
      const filePath = path.join(__dirname, "../public/uploads/hotels", image.name)
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath)
      }

      // Delete image record
      await image.destroy()

      return res.status(200).json(Response.success("Xóa hình ảnh khách sạn thành công"))
    } catch (error) {
      console.error("Delete hotel image error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi xóa hình ảnh khách sạn: " + error.message, 500))
    }
  }

  // Search hotels
  static async searchHotels(req, res) {
    try {
      const { q } = req.query
      const { page = 1, limit = 10 } = req.query
      const offset = (page - 1) * limit

      if (!q) {
        return res.status(400).json(Response.error("Vui lòng cung cấp từ khóa tìm kiếm", 400))
      }

      const whereClause = {
        active: true,
        [Op.or]: [
          { name: { [Op.like]: `%${q}%` } },
          { address: { [Op.like]: `%${q}%` } },
          { description: { [Op.like]: `%${q}%` } },
        ],
      }

      const { count, rows } = await Hotel.findAndCountAll({
        where: whereClause,
        limit: Number.parseInt(limit),
        offset: Number.parseInt(offset),
        include: [
          {
            model: ImageHotel,
            attributes: ["id", "name"],
            limit: 1,
          },
          {
            model: Utility,
            as: "Utilities",
            attributes: ["id", "name", "type", "icon"],
            through: { attributes: [] },
          },
        ],
      })

      // Calculate ratings for each hotel
      const hotelsWithRatings = await Promise.all(
        rows.map(async (hotel) => {
          const avgRating = await Rate.findOne({
            attributes: [[sequelize.fn("AVG", sequelize.col("rating")), "average_rating"]],
            where: { hotelid: hotel.id },
            raw: true,
          })

          const totalReviews = await Rate.count({
            where: { hotelid: hotel.id },
          })

          const hotelData = hotel.toJSON()
          hotelData.average_rating = Number.parseFloat(avgRating?.average_rating || 0).toFixed(1)
          hotelData.total_reviews = totalReviews

          if (hotelData.ImageHotels) {
            hotelData.ImageHotels = hotelData.ImageHotels.map((img) => ({
              ...img,
              url: `/uploads/hotels/${img.name}`,
            }))
          }

          return hotelData
        }),
      )

      const result = {
        hotels: hotelsWithRatings,
        pagination: {
          total: count,
          page: Number.parseInt(page),
          limit: Number.parseInt(limit),
          pages: Math.ceil(count / limit),
        },
      }

      return res.status(200).json(Response.success("Tìm kiếm khách sạn thành công", result))
    } catch (error) {
      console.error("Search hotels error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi tìm kiếm khách sạn: " + error.message, 500))
    }
  }

  static async filterHotels(req, res) {
    try {
      const { address, startDate, endDate, numGuests } = req.body

      if (!startDate || !endDate || !numGuests) {
        return res
          .status(400)
          .json(Response.error("Vui lòng cung cấp ngày nhận phòng, ngày trả phòng và số người", 400))
      }

      const whereClause = {
        active: true,
        status: "approved",
      }

      if (address) {
        whereClause.address = { [Op.like]: `%${address}%` }
      }

      // Lấy các khách sạn có phòng phù hợp
      const hotels = await Hotel.findAll({
        where: whereClause,
        include: [
          {
            model: Room,
            as: "Rooms",
            where: {
              active: true,
              qualitypeople: { [Op.gte]: numGuests },
            },
            required: true,
          },
          {
            model: ImageHotel,
            attributes: ["id", "name"],
            limit: 1,
          },
          {
            model: Utility,
            as: "Utilities",
            attributes: ["id", "name", "type", "icon"],
            through: { attributes: [] },
          },
        ],
      })

      // Lọc các khách sạn có phòng trống
      const filteredHotels = []
      for (const hotel of hotels) {
        // Đếm số phòng đã đặt
        const bookedRooms = await sequelize.query(
          `SELECT COUNT(DISTINCT b.id) as bookedCount
           FROM bookinghotel b
           JOIN room r ON b.roomid = r.id
           WHERE r.hotelid = :hotelId
           AND r.qualitypeople >= :numGuests
           AND b.start_date <= :endDate
           AND b.end_date >= :startDate
           AND b.status NOT IN ('cancelled')`,
          {
            replacements: { hotelId: hotel.id, startDate, endDate, numGuests },
            type: sequelize.QueryTypes.SELECT,
          }
        )

        // Đếm tổng số phòng phù hợp
        const totalRooms = await Room.count({
          where: {
            hotelid: hotel.id,
            active: true,
            qualitypeople: { [Op.gte]: numGuests },
          },
        })

        const bookedCount = bookedRooms[0].bookedCount || 0

        // Nếu còn ít nhất một phòng trống
        if (totalRooms > bookedCount) {
          const avgRating = await Rate.findOne({
            attributes: [[sequelize.fn("AVG", sequelize.col("rating")), "average_rating"]],
            where: { hotelid: hotel.id },
            raw: true,
          })

          const totalReviews = await Rate.count({
            where: { hotelid: hotel.id },
          })

          const hotelData = hotel.toJSON()
          hotelData.average_rating = Number.parseFloat(avgRating?.average_rating || 0).toFixed(1)
          hotelData.total_reviews = totalReviews
          hotelData.available_rooms = totalRooms - bookedCount

          if (hotelData.ImageHotels) {
            hotelData.ImageHotels = hotelData.ImageHotels.map((img) => ({
              ...img,
              url: `/uploads/hotels/${img.name}`,
            }))
          }

          filteredHotels.push(hotelData)
        }
      }

      return res.status(200).json(Response.success("Tìm kiếm khách sạn thành công", filteredHotels))
    } catch (error) {
      console.error("Filter hotels error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi tìm kiếm khách sạn: " + error.message, 500))
    }
  }


  // Get hotels by business user
  static async getHotelsByBusinessUser(req, res) {
    try {
      const userId = req.user.id
      const { page = 1, limit = 10 } = req.query
      const offset = (page - 1) * limit

      const { count, rows } = await Hotel.findAndCountAll({
        where: { userid: userId, active: true },
        limit: Number.parseInt(limit),
        offset: Number.parseInt(offset),
        include: [
          {
            model: ImageHotel,
            attributes: ["id", "name"],
          },
          {
            model: Utility,
            as: "Utilities",
            attributes: ["id", "name", "type", "icon"],
            through: { attributes: [] },
          },
        ],
      })

      // Add rating info for each hotel
      const hotelsWithRatings = await Promise.all(
        rows.map(async (hotel) => {
          const avgRating = await Rate.findOne({
            attributes: [[sequelize.fn("AVG", sequelize.col("rating")), "average_rating"]],
            where: { hotelid: hotel.id },
            raw: true,
          })

          const totalReviews = await Rate.count({
            where: { hotelid: hotel.id },
          })

          const hotelData = hotel.toJSON()
          hotelData.average_rating = Number.parseFloat(avgRating?.average_rating || 0).toFixed(1)
          hotelData.total_reviews = totalReviews

          if (hotelData.ImageHotels) {
            hotelData.ImageHotels = hotelData.ImageHotels.map((img) => ({
              ...img,
              url: `/uploads/hotels/${img.name}`,
            }))
          }

          return hotelData
        }),
      )

      const result = {
        hotels: hotelsWithRatings,
        pagination: {
          total: count,
          page: Number.parseInt(page),
          limit: Number.parseInt(limit),
          pages: Math.ceil(count / limit),
        },
      }

      return res.status(200).json(Response.success("Lấy danh sách khách sạn của bạn thành công", result))
    } catch (error) {
      console.error("Get hotels by business user error:", error)
      return res
        .status(500)
        .json(Response.error("Đã xảy ra lỗi khi lấy danh sách khách sạn của bạn: " + error.message, 500))
    }
  }

  // Get hotel booking statistics
  static async getHotelBookingStats(req, res) {
    try {
      const { hotelId } = req.params

      // Get hotel
      const hotel = await Hotel.findByPk(hotelId)

      if (!hotel) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin khách sạn", 404))
      }

      // Check permissions
      if (req.user.role === Config.ROLES.BUSINESS && hotel.userid !== req.user.id) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
      }

      // Total bookings for this hotel
      const totalBookings = await BookingHotel.count({
        include: [
          {
            model: Room,
            where: { hotelid: hotelId },
            attributes: [],
          },
        ],
      })

      // Total revenue for this hotel
      const totalRevenue = await BookingHotel.sum("total_price", {
        include: [
          {
            model: Room,
            where: { hotelid: hotelId },
            attributes: [],
          },
        ],
      })

      // Bookings by month (last 12 months) for this hotel
      const monthlyStats = await BookingHotel.findAll({
        attributes: [
          [sequelize.fn("MONTH", sequelize.col("BookingHotel.create_at")), "month"],
          [sequelize.fn("YEAR", sequelize.col("BookingHotel.create_at")), "year"],
          [sequelize.fn("COUNT", sequelize.col("BookingHotel.id")), "bookings"],
          [sequelize.fn("SUM", sequelize.col("BookingHotel.total_price")), "revenue"],
        ],
        include: [
          {
            model: Room,
            where: { hotelid: hotelId },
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

      const stats = {
        total_bookings: totalBookings,
        total_revenue: totalRevenue || 0,
        monthly_stats: monthlyStats,
      }

      return res.status(200).json(Response.success("Lấy thống kê đặt phòng thành công", stats))
    } catch (error) {
      console.error("Get hotel booking stats error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy thống kê đặt phòng: " + error.message, 500))
    }
  }

  // Search rooms by hotel address
  static async searchRoomsByAddress(req, res) {
    try {
      const { address, page = 1, limit = 10 } = req.query
      const offset = (page - 1) * limit

      if (!address) {
        return res.status(400).json(Response.error("Vui lòng cung cấp địa chỉ để tìm kiếm", 400))
      }

      // Tách các từ khóa, loại bỏ khoảng trắng thừa
      const keywords = address
        .toLowerCase()
        .split(",")
        .map(s => s.trim())
        .filter(Boolean)

      // Tạo điều kiện để tất cả từ khóa đều xuất hiện trong address
      const addressConditions = keywords.map(kw => ({
        [Op.like]: `%${kw}%`
      }))

      const hotels = await Hotel.findAll({
        where: {
          active: true,
          status: "approved",
          [Op.and]: addressConditions.map(cond =>
            sequelize.where(
              sequelize.fn("LOWER", sequelize.col("address")),
              cond
            )
          )
        },
        attributes: ["id", "name", "address"],
      })

      if (!hotels || hotels.length === 0) {
        return res.status(200).json(Response.success("Không tìm thấy phòng nào phù hợp", {
          rooms: [],
          pagination: {
            total: 0,
            page: Number.parseInt(page),
            limit: Number.parseInt(limit),
            pages: 0,
          }
        }))
      }

      const hotelIds = hotels.map(h => h.id)

      const { count, rows } = await Room.findAndCountAll({
        where: {
          hotelid: { [Op.in]: hotelIds },
          active: true,
        },
        include: [
          {
            model: Hotel,
            attributes: ["id", "name", "address"],
          },
        ],
        limit: Number.parseInt(limit),
        offset: Number.parseInt(offset),
        order: [["create_at", "DESC"]],
      })

      const result = {
        rooms: rows,
        pagination: {
          total: count,
          page: Number.parseInt(page),
          limit: Number.parseInt(limit),
          pages: Math.ceil(count / limit),
        },
      }

      return res.status(200).json(Response.success("Tìm kiếm phòng thành công", result))
    } catch (error) {
      console.error("Search rooms by address error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi tìm kiếm phòng: " + error.message, 500))
    }
  }

  // Admin duyệt hotel
  static async approveHotel(req, res) {
    try {
      const { hotelId } = req.params
      const { status } = req.body // "approved" hoặc "rejected"

      if (req.user.role !== Config.ROLES.ADMIN) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
      }

      const hotel = await Hotel.findByPk(hotelId)
      if (!hotel) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin khách sạn", 404))
      }

      await hotel.update({ status })

      return res.status(200).json(Response.success("Cập nhật trạng thái khách sạn thành công", hotel))
    } catch (error) {
      console.error("Approve hotel error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi duyệt khách sạn: " + error.message, 500))
    }
  }

  // Lấy tất cả hotel cho admin (không filter status)
  static async getAllHotels(req, res) {
    try {
      const { page = 1, limit = 10, name, address, status } = req.query
      const offset = (page - 1) * limit

      const whereClause = { active: true }
      if (name) {
        whereClause.name = { [Op.like]: `%${name}%` }
      }
      if (address) {
        whereClause.address = { [Op.like]: `%${address}%` }
      }
      if (status) {
        whereClause.status = status
      }

      const { count, rows } = await Hotel.findAndCountAll({
        where: whereClause,
        limit: Number.parseInt(limit),
        offset: Number.parseInt(offset),
        include: [
          {
            model: User,
            attributes: ["username"],
            include: [{ model: Customer, attributes: ["fullname"] }],
          },
          {
            model: ImageHotel,
            attributes: ["id", "name"],
          },
          {
            model: Utility,
            as: "Utilities",
            attributes: ["id", "name", "type", "icon"],
            through: { attributes: [] },
          },
        ],
      })

      // Tính rating cho từng hotel
      const hotelsWithRatings = await Promise.all(
        rows.map(async (hotel) => {
          const avgRating = await Rate.findOne({
            attributes: [[sequelize.fn("AVG", sequelize.col("rating")), "average_rating"]],
            where: { hotelid: hotel.id },
            raw: true,
          })
          const totalReviews = await Rate.count({ where: { hotelid: hotel.id } })
          const ratingDistribution = await Rate.findAll({
            attributes: ["rating", [sequelize.fn("COUNT", sequelize.col("rating")), "count"]],
            where: { hotelid: hotel.id },
            group: ["rating"],
            order: [["rating", "DESC"]],
            raw: true,
          })
          const hotelData = hotel.toJSON()
          hotelData.average_rating = Number.parseFloat(avgRating?.average_rating || 0).toFixed(1)
          hotelData.total_reviews = totalReviews
          hotelData.rating_distribution = ratingDistribution
          if (hotelData.ImageHotels) {
            hotelData.ImageHotels = hotelData.ImageHotels.map((img) => ({
              ...img,
              url: `/uploads/hotels/${img.name}`,
            }))
          }
          return hotelData
        }),
      )

      const result = {
        hotels: hotelsWithRatings,
        pagination: {
          total: count,
          page: Number.parseInt(page),
          limit: Number.parseInt(limit),
          pages: Math.ceil(count / limit),
        },
      }

      return res.status(200).json(Response.success("Lấy danh sách khách sạn thành công", result))
    } catch (error) {
      console.error("Get all hotels error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy danh sách khách sạn: " + error.message, 500))
    }
  }
}

module.exports = HotelController
