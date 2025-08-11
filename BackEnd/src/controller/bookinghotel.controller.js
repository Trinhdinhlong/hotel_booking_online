// controller/bookinghotel.controller.js
const { BookingHotel, Hotel, Room, Point, User, Customer } = require("../models")
const Response = require("../utils/response")
const Config = require("../config/config")

class BookingHotelController {
  // Create a new booking
  static async createBooking(req, res) {
    try {
      const { roomid, roomquanlity, start_date, end_date, userid } = req.body
      console.log("REQ.BODY:", req.body)
      console.log("roomid:", req.body.roomid, "roomquanlity:", req.body.roomquanlity, "start_date:", req.body.start_date, "end_date:", req.body.end_date)
      // Validate input
      if (!roomid || !roomquanlity || !start_date || !end_date) {
        return res.status(400).json(Response.error("Vui lòng cung cấp đầy đủ thông tin đặt phòng", 400))
      }

      // Check if room exists
      const room = await Room.findByPk(roomid, {
        include: [{ model: Hotel }],
      })
      if (!room) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin phòng", 404))
      }

      // Check if room is active
      if (!room.active) {
        return res.status(400).json(Response.error("Phòng này hiện không khả dụng", 400))
      }

      // Check if hotel is active
      if (!room.Hotel.active) {
        return res.status(400).json(Response.error("Khách sạn này hiện không khả dụng", 400))
      }

      // Calculate total price
      const startDate = new Date(start_date)
      const endDate = new Date(end_date)
      const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24))

      if (days <= 0) {
        return res.status(400).json(Response.error("Ngày nhận phòng phải trước ngày trả phòng", 400))
      }

      const total_price = room.price * roomquanlity * days

      // Create booking
      const booking = await BookingHotel.create({
        userid: userid || req.user.id,
        roomid,
        roomquanlity,
        total_price,
        start_date,
        end_date,
        status: "pending",
      })

      // Add points for booking (1 point per 100 in total price)
      const pointsToAdd = Math.floor(total_price / 100)
      if (pointsToAdd > 0) {
        // Get current points
        const pointRecord = await Point.findOne({
          where: { userid: userid || req.user.id },
        })

        if (!pointRecord) {
          // Create new point record if it doesn't exist
          await Point.create({
            userid: userid || req.user.id,
            point: pointsToAdd,
            start_date: new Date(),
            history_point: JSON.stringify([
              {
                date: new Date(),
                points: pointsToAdd,
                reason: "Booking points",
              },
            ]),
          })
        } else {
          // Parse history and add new entry
          let history = []
          try {
            const currentHistory = pointRecord.history_point
            history = currentHistory || []
          } catch (error) {
            console.error("Error parsing history_point:", error)
            history = []
          }

          // Add new entry to history
          history.push({
            date: new Date(),
            points: pointsToAdd,
            reason: "Booking points",
          })

          // Update points
          await pointRecord.update({
            point: pointRecord.point + pointsToAdd,
            history_point: JSON.stringify(history),
          })
        }
      }

      // Get booking with details
      const bookingWithDetails = await BookingHotel.findByPk(booking.id, {
        include: [
          {
            model: Room,
            include: [{ model: Hotel, attributes: ["name", "address"] }],
          },
          {
            model: User,
            attributes: ["username", "email"],
            include: [
              {
                model: Customer,
                attributes: ["fullname", "phonenumber"],
              },
            ],
          },
        ],
      })

      return res.status(201).json(Response.success("Đặt phòng thành công", bookingWithDetails))
    } catch (error) {
      console.error("Create booking error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi đặt phòng: " + error.message, 500))
    }
  }

  // Get booking by ID
  static async getBookingById(req, res) {
    try {
      const { bookingId } = req.params

      const booking = await BookingHotel.findByPk(bookingId, {
        include: [
          {
            model: Room,
            include: [{ model: Hotel, attributes: ["name", "address"] }],
          },
          {
            model: User,
            attributes: ["username", "email"],
            include: [
              {
                model: Customer,
                attributes: ["fullname", "phonenumber"],
              },
            ],
          },
        ],
      })

      if (!booking) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin đặt phòng", 404))
      }

      // Check permissions
      const isOwner = booking.userid === req.user.id
      const isHotelOwner = booking.Room.Hotel.userid === req.user.id
      const isAdmin = req.user.role === Config.ROLES.ADMIN

      if (!isOwner && !isHotelOwner && !isAdmin) {
        return res.status(403).json(Response.error("Bạn không có quyền xem thông tin đặt phòng này", 403))
      }

      return res.status(200).json(Response.success("Lấy thông tin đặt phòng thành công", booking))
    } catch (error) {
      console.error("Get booking by ID error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy thông tin đặt phòng: " + error.message, 500))
    }
  }

  // Get user's bookings
  static async getUserBookings(req, res) {
    try {
      const userId = req.user.id
      const { page = 1, limit = 10 } = req.query
      const offset = (page - 1) * limit

      const { count, rows } = await BookingHotel.findAndCountAll({
        where: { userid: userId },
        include: [
          {
            model: Room,
            include: [{ model: Hotel, attributes: ["name", "address"] }],
          },
        ],
        order: [["create_at", "DESC"]],
        limit: Number.parseInt(limit),
        offset: Number.parseInt(offset),
      })

      const result = {
        bookings: rows,
        pagination: {
          total: count,
          page: Number.parseInt(page),
          limit: Number.parseInt(limit),
          pages: Math.ceil(count / limit),
        },
      }

      return res.status(200).json(Response.success("Lấy danh sách đặt phòng của bạn thành công", result))
    } catch (error) {
      console.error("Get user bookings error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy danh sách đặt phòng: " + error.message, 500))
    }
  }

  // Get hotel's bookings (business owner or admin only)
  static async getHotelBookings(req, res) {
    try {
      const { hotelId } = req.params
      const { page = 1, limit = 10 } = req.query
      const offset = (page - 1) * limit

      // Get hotel
      const hotel = await Hotel.findByPk(hotelId)

      if (!hotel) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin khách sạn", 404))
      }

      // Check permissions
      if (hotel.userid !== req.user.id && req.user.role !== Config.ROLES.ADMIN) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
      }

      const { count, rows } = await BookingHotel.findAndCountAll({
        include: [
          {
            model: Room,
            where: { hotelid: hotelId },
            include: [{ model: Hotel, attributes: ["name", "address"] }],
          },
          {
            model: User,
            attributes: ["username", "email"],
            include: [
              {
                model: Customer,
                attributes: ["fullname", "phonenumber"],
              },
            ],
          },
        ],
        order: [["create_at", "DESC"]],
        limit: Number.parseInt(limit),
        offset: Number.parseInt(offset),
      })

      const result = {
        bookings: rows,
        pagination: {
          total: count,
          page: Number.parseInt(page),
          limit: Number.parseInt(limit),
          pages: Math.ceil(count / limit),
        },
      }

      return res.status(200).json(Response.success("Lấy danh sách đặt phòng của khách sạn thành công", result))
    } catch (error) {
      console.error("Get hotel bookings error:", error)
      return res
        .status(500)
        .json(Response.error("Đã xảy ra lỗi khi lấy danh sách đặt phòng của khách sạn: " + error.message, 500))
    }
  }

  // Get all bookings (admin only)
  static async getAllBookings(req, res) {
    try {
      const { page = 1, limit = 10 } = req.query
      const offset = (page - 1) * limit

      if (req.user.role !== Config.ROLES.ADMIN) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
      }

      const { count, rows } = await BookingHotel.findAndCountAll({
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
        order: [["create_at", "DESC"]],
        limit: Number.parseInt(limit),
        offset: Number.parseInt(offset),
      })

      const result = {
        bookings: rows,
        pagination: {
          total: count,
          page: Number.parseInt(page),
          limit: Number.parseInt(limit),
          pages: Math.ceil(count / limit),
        },
      }

      return res.status(200).json(Response.success("Lấy danh sách tất cả đặt phòng thành công", result))
    } catch (error) {
      console.error("Get all bookings error:", error)
      return res
        .status(500)
        .json(Response.error("Đã xảy ra lỗi khi lấy danh sách tất cả đặt phòng: " + error.message, 500))
    }
  }

  // Update booking status
  static async updateBookingStatus(req, res) {
    try {
      const { bookingId } = req.params
      const { status } = req.body

      // Validate status
      const validStatuses = ["pending", "confirmed", "cancelled", "completed"]
      if (!validStatuses.includes(status)) {
        return res.status(400).json(Response.error("Trạng thái không hợp lệ", 400))
      }

      const booking = await BookingHotel.findByPk(bookingId, {
        include: [
          {
            model: Room,
            include: [{ model: Hotel }],
          },
        ],
      })

      if (!booking) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin đặt phòng", 404))
      }

      // Check permissions
      const isOwner = booking.userid === req.user.id
      const isHotelOwner = booking.Room.Hotel.userid === req.user.id
      const isAdmin = req.user.role === Config.ROLES.ADMIN

      if (!isOwner && !isHotelOwner && !isAdmin) {
        return res.status(403).json(Response.error("Bạn không có quyền cập nhật đặt phòng này", 403))
      }

      // Update booking status
      await booking.update({ status })

      return res.status(200).json(Response.success("Cập nhật trạng thái đặt phòng thành công"))
    } catch (error) {
      console.error("Update booking status error:", error)
      return res
        .status(500)
        .json(Response.error("Đã xảy ra lỗi khi cập nhật trạng thái đặt phòng: " + error.message, 500))
    }
  }

  // Cancel booking
  static async cancelBooking(req, res) {
    try {
      const { bookingId } = req.params

      const booking = await BookingHotel.findByPk(bookingId)

      if (!booking) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin đặt phòng", 404))
      }

      // Check permissions
      if (booking.userid !== req.user.id && req.user.role !== Config.ROLES.ADMIN) {
        return res.status(403).json(Response.error("Bạn không có quyền hủy đặt phòng này", 403))
      }

      // Update status to cancelled instead of deleting
      await booking.update({ status: "cancelled" })

      return res.status(200).json(Response.success("Hủy đặt phòng thành công"))
    } catch (error) {
      console.error("Cancel booking error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi hủy đặt phòng: " + error.message, 500))
    }
  }
}

module.exports = BookingHotelController
