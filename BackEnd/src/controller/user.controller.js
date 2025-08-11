// controller/user.controller.js
const { User, Customer, Point, Role } = require("../models")
const { Op } = require("sequelize")
const Response = require("../utils/response")
const Config = require("../config/config")
const { uploadUserImage } = require("../config/multer")
const fs = require("fs")
const path = require("path")

class UserController {
  // Get all users (admin only)
  static async getAllUsers(req, res) {
    try {
      const { page = 1, limit = 10 } = req.query
      const offset = (page - 1) * limit

      if (req.user.role !== Config.ROLES.ADMIN) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
      }

      const { count, rows } = await User.findAndCountAll({
        attributes: { exclude: ["password"] },
        include: [
          {
            model: Role,
            attributes: ["name"],
          },
        ],
        limit: Number.parseInt(limit),
        offset: Number.parseInt(offset),
      })

      const result = {
        users: rows,
        pagination: {
          total: count,
          page: Number.parseInt(page),
          limit: Number.parseInt(limit),
          pages: Math.ceil(count / limit),
        },
      }

      return res.status(200).json(Response.success("Lấy danh sách người dùng thành công", result))
    } catch (error) {
      console.error("Get all users error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy danh sách người dùng: " + error.message, 500))
    }
  }

  // Get users by role (admin only)
  static async getUsersByRole(req, res) {
    try {
      const { roleId } = req.params
      const { page = 1, limit = 10 } = req.query
      const offset = (page - 1) * limit

      if (req.user.role !== Config.ROLES.ADMIN) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
      }

      const { count, rows } = await User.findAndCountAll({
        where: { roleid: roleId },
        attributes: { exclude: ["password"] },
        include: [
          {
            model: Role,
            attributes: ["name"],
          },
        ],
        limit: Number.parseInt(limit),
        offset: Number.parseInt(offset),
      })

      const result = {
        users: rows,
        pagination: {
          total: count,
          page: Number.parseInt(page),
          limit: Number.parseInt(limit),
          pages: Math.ceil(count / limit),
        },
      }

      return res.status(200).json(Response.success("Lấy danh sách người dùng theo vai trò thành công", result))
    } catch (error) {
      console.error("Get users by role error:", error)
      return res
        .status(500)
        .json(Response.error("Đã xảy ra lỗi khi lấy danh sách người dùng theo vai trò: " + error.message, 500))
    }
  }

  // Get user by ID (admin only)
  static async getUserById(req, res) {
    try {
      const { userId } = req.params

      if (req.user.role !== Config.ROLES.ADMIN && req.user.id !== Number.parseInt(userId)) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
      }

      // Get user data
      const user = await User.findByPk(userId, {
        attributes: { exclude: ["password"] },
        include: [
          {
            model: Role,
            attributes: ["name"],
          },
        ],
      })

      if (!user) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin người dùng", 404))
      }

      // Get customer data
      const customer = await Customer.findOne({
        where: { userid: userId },
      })

      // Get points
      const points = await Point.findOne({
        where: { userid: userId },
      })

      if (customer && customer.image) {
        const customerData = customer.toJSON()
        customerData.imageUrl = `/uploads/users/${customerData.image}`
        const customerInfo = customerData
      }

      return res.status(200).json(
        Response.success("Lấy thông tin người dùng thành công", {
          user,
          customer,
          points,
        }),
      )
    } catch (error) {
      console.error("Get user by ID error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy thông tin người dùng: " + error.message, 500))
    }
  }

  // Update user profile
  static async updateProfile(req, res) {
    try {
      const userId = req.user.id
      const { fullname, dateofbirth, phonenumber, address } = req.body

      // Update customer data
      const customerData = {}
      if (fullname) customerData.fullname = fullname
      if (dateofbirth) customerData.dateofbirth = dateofbirth
      if (phonenumber) customerData.phonenumber = phonenumber
      if (address) customerData.address = address

      // Handle image upload
      if (req.file) {
        // Get existing customer to delete old image
        const existingCustomer = await Customer.findOne({
          where: { userid: userId },
        })

        // Delete old image file if exists
        if (existingCustomer && existingCustomer.image) {
          const oldImagePath = path.join(__dirname, "../public/uploads/users", existingCustomer.image)
          if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath)
          }
        }

        customerData.image = req.file.filename
      }

      // Check if customer exists
      const existingCustomer = await Customer.findOne({
        where: { userid: userId },
      })

      if (existingCustomer) {
        // Update existing customer
        await existingCustomer.update(customerData)
      } else {
        // Create new customer profile
        await Customer.create({
          userid: userId,
          ...customerData,
        })
      }

      // Get updated customer data
      const customer = await Customer.findOne({
        where: { userid: userId },
      })

      // Add image URL if exists
      const customerDataValues = customer.toJSON()
      if (customerDataValues.image) {
        customerDataValues.imageUrl = `/uploads/users/${customerDataValues.image}`
      }

      return res
        .status(200)
        .json(Response.success("Cập nhật thông tin cá nhân thành công", { customer: customerDataValues }))
    } catch (error) {
      // Delete uploaded file if error occurs
      if (req.file) {
        const filePath = path.join(__dirname, "../public/uploads/users", req.file.filename)
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath)
        }
      }

      console.error("Update profile error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi cập nhật thông tin cá nhân: " + error.message, 500))
    }
  }

  // Update user status (admin only)
  static async updateUserStatus(req, res) {
    try {
      const { userId } = req.params
      const { active } = req.body

      if (req.user.role !== Config.ROLES.ADMIN) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
      }

      // Check if user exists
      const user = await User.findByPk(userId)
      if (!user) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin người dùng", 404))
      }

      // Update user status
      await user.update({ active })

      return res.status(200).json(Response.success(`${active ? "Kích hoạt" : "Vô hiệu hóa"} tài khoản thành công`))
    } catch (error) {
      console.error("Update user status error:", error)
      return res
        .status(500)
        .json(Response.error("Đã xảy ra lỗi khi cập nhật trạng thái người dùng: " + error.message, 500))
    }
  }

  // Update user role (admin only)
  static async updateUserRole(req, res) {
    try {
      const { userId } = req.params
      const { roleid } = req.body

      if (req.user.role !== Config.ROLES.ADMIN) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
      }

      // Check if user exists
      const user = await User.findByPk(userId)
      if (!user) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin người dùng", 404))
      }

      // Update user role
      await user.update({ roleid })

      return res.status(200).json(Response.success("Cập nhật vai trò người dùng thành công"))
    } catch (error) {
      console.error("Update user role error:", error)
      return res
        .status(500)
        .json(Response.error("Đã xảy ra lỗi khi cập nhật vai trò người dùng: " + error.message, 500))
    }
  }

  // Add points to user (admin only)
  static async addPoints(req, res) {
    try {
      const { userId } = req.params
      const { points, reason } = req.body

      if (req.user.role !== Config.ROLES.ADMIN) {
        return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này", 403))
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
              reason: reason || "Points added",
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
          points: points,
          reason: reason || "Points added",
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
      })

      return res.status(200).json(Response.success("Cập nhật điểm thành công", { points: updatedPoints }))
    } catch (error) {
      console.error("Add points error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi cập nhật điểm: " + error.message, 500))
    }
  }

  // Thêm method mới để xóa ảnh profile
  static async deleteProfileImage(req, res) {
    try {
      const userId = req.user.id

      // Get customer
      const customer = await Customer.findOne({
        where: { userid: userId },
      })

      if (!customer || !customer.image) {
        return res.status(404).json(Response.error("Không tìm thấy ảnh đại diện", 404))
      }

      // Delete file from filesystem
      const filePath = path.join(__dirname, "../public/uploads/users", customer.image)
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath)
      }

      // Update customer record
      await customer.update({ image: null })

      return res.status(200).json(Response.success("Xóa ảnh đại diện thành công"))
    } catch (error) {
      console.error("Delete profile image error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi xóa ảnh đại diện: " + error.message, 500))
    }
  }
}

module.exports = UserController
