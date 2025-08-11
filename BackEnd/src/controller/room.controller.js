// controller/room.controller.js
const { Room, Hotel } = require("../models")
const Response = require("../utils/response")
const Config = require("../config/config")

class RoomController {
  // Get rooms for a hotel
  static async getRoomsByHotel(req, res) {
    try {
      const { hotelId } = req.params
      const { page = 1, limit = 10 } = req.query
      const offset = (page - 1) * limit

      // Check if hotel exists
      const hotel = await Hotel.findByPk(hotelId)
      if (!hotel) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin khách sạn", 404))
      }

      // Check if user owns the hotel (for business users)
      if (req.user && req.user.role === Config.ROLES.BUSINESS && hotel.userid !== req.user.id) {
        return res.status(403).json(Response.error("Bạn không có quyền xem phòng của khách sạn này", 403))
      }

      const { count, rows } = await Room.findAndCountAll({
        where: { hotelid: hotelId, active: true },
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

      return res.status(200).json(Response.success("Lấy danh sách phòng thành công", result))
    } catch (error) {
      console.error("Get rooms by hotel error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy danh sách phòng: " + error.message, 500))
    }
  }

  // Create new room
  static async createRoom(req, res) {
    try {
      const { hotelId } = req.params
      const { name, qualitypeople, price } = req.body

      // Validate input
      if (!name || !qualitypeople || !price) {
        return res.status(400).json(Response.error("Vui lòng cung cấp đầy đủ thông tin phòng", 400))
      }

      // Check if hotel exists
      const hotel = await Hotel.findByPk(hotelId)
      if (!hotel) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin khách sạn", 404))
      }

      // Check if user owns the hotel
      if (req.user.role === Config.ROLES.BUSINESS && hotel.userid !== req.user.id) {
        return res.status(403).json(Response.error("Bạn không có quyền thêm phòng cho khách sạn này", 403))
      }

      // Create room
      const room = await Room.create({
        hotelid: hotelId,
        name,
        qualitypeople,
        price,
      })

      return res.status(201).json(Response.success("Tạo phòng mới thành công", room))
    } catch (error) {
      console.error("Create room error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi tạo phòng mới: " + error.message, 500))
    }
  }

  // Update room
  static async updateRoom(req, res) {
    try {
      const { roomId } = req.params
      const { name, qualitypeople, price } = req.body

      // Get room
      const room = await Room.findByPk(roomId, {
        include: [{ model: Hotel }],
      })

      if (!room) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin phòng", 404))
      }

      // Check if user owns the hotel
      if (req.user.role === Config.ROLES.BUSINESS && room.Hotel.userid !== req.user.id) {
        return res.status(403).json(Response.error("Bạn không có quyền sửa phòng này", 403))
      }

      // Update room
      const updateData = {}
      if (name) updateData.name = name
      if (qualitypeople) updateData.qualitypeople = qualitypeople
      if (price) updateData.price = price

      await room.update(updateData)

      // Get updated room
      const updatedRoom = await Room.findByPk(roomId)

      return res.status(200).json(Response.success("Cập nhật thông tin phòng thành công", updatedRoom))
    } catch (error) {
      console.error("Update room error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi cập nhật thông tin phòng: " + error.message, 500))
    }
  }

  // Delete room
  static async deleteRoom(req, res) {
    try {
      const { roomId } = req.params

      // Get room
      const room = await Room.findByPk(roomId, {
        include: [{ model: Hotel }],
      })

      if (!room) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin phòng", 404))
      }

      // Check if user owns the hotel
      if (req.user.role === Config.ROLES.BUSINESS && room.Hotel.userid !== req.user.id) {
        return res.status(403).json(Response.error("Bạn không có quyền xóa phòng này", 403))
      }

      // Soft delete room
      await room.update({ active: false })

      return res.status(200).json(Response.success("Xóa phòng thành công"))
    } catch (error) {
      console.error("Delete room error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi xóa phòng: " + error.message, 500))
    }
  }

  // Get room by ID
  static async getRoomById(req, res) {
    try {
      const { roomId } = req.params

      const room = await Room.findByPk(roomId, {
        include: [
          {
            model: Hotel,
            attributes: ["id", "name", "address"],
          },
        ],
      })

      if (!room) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin phòng", 404))
      }

      return res.status(200).json(Response.success("Lấy thông tin phòng thành công", room))
    } catch (error) {
      console.error("Get room by ID error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy thông tin phòng: " + error.message, 500))
    }
  }
}

module.exports = RoomController
