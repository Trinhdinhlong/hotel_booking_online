// controller/auth.controller.js
const { User, Customer, Role, Point } = require("../models")
const { generateToken } = require("../utils/jwt")
const Response = require("../utils/response")
const Config = require("../config/config")

class AuthController {
  // Register a new user
  static async register(req, res) {
    try {
      const {
        username,
        email,
        password,
        fullname,
        dateofbirth,
        phonenumber,
        address,
        roleid = Config.ROLES.USER,
      } = req.body

      // Validate input
      if (!username || !email || !password || !fullname) {
        return res
          .status(400)
          .json(Response.error("Vui lòng cung cấp đầy đủ thông tin: username, email, password, fullname", 400))
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        return res.status(400).json(Response.error("Email không hợp lệ", 400))
      }

      // Validate phone number if provided
      if (phonenumber && !/^[0-9+\-\s()]+$/.test(phonenumber)) {
        return res.status(400).json(Response.error("Số điện thoại không hợp lệ", 400))
      }

      // Check if username or email already exists
      const existingUserByUsername = await User.findOne({ where: { username } })
      const existingUserByEmail = await User.findOne({ where: { email } })

      if (existingUserByUsername) {
        return res.status(400).json(Response.error("Username đã tồn tại trong hệ thống", 400))
      }

      if (existingUserByEmail) {
        return res.status(400).json(Response.error("Email đã tồn tại trong hệ thống", 400))
      }

      // Check if role is valid
      const role = await Role.findByPk(roleid)
      if (!role) {
        return res.status(400).json(Response.error("Role không hợp lệ", 400))
      }

      // Create user
      const user = await User.create({
        username,
        email,
        password,
        roleid,
      })

      // Create customer profile with full information
      await Customer.create({
        userid: user.id,
        fullname,
        dateofbirth: dateofbirth || null,
        phonenumber: phonenumber || null,
        address: address || null,
      })

      // Initialize points for user role only
      if (roleid === Config.ROLES.USER) {
        await Point.create({
          userid: user.id,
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
      }

      return res.status(201).json(
        Response.success("Đăng ký thành công! Vui lòng đăng nhập để tiếp tục.", {
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            roleid: user.roleid,
            role_name: role.name,
          },
        }),
      )
    } catch (error) {
      console.error("Register error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi đăng ký: " + error.message, 500))
    }
  }

  // Login
  static async login(req, res) {
    try {
      const { username, password } = req.body

      // Validate input
      if (!username || !password) {
        return res.status(400).json(Response.error("Vui lòng cung cấp username và password", 400))
      }

      // Find user by username
      const user = await User.findOne({
        where: { username },
        include: [
          {
            model: Role,
            attributes: ["name"],
          },
        ],
      })

      if (!user) {
        return res.status(401).json(Response.error("Username hoặc password không chính xác", 401))
      }

      // Check if user is active
      if (!user.active) {
        return res.status(401).json(Response.error("Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên", 401))
      }

      // Verify password
      const isPasswordValid = await user.verifyPassword(password)
      if (!isPasswordValid) {
        return res.status(401).json(Response.error("Username hoặc password không chính xác", 401))
      }

      // Generate token
      const token = generateToken({
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.roleid,
      })

      return res
        .status(200)
        .json(Response.success("Đăng nhập thành công", { user: { ...user.toJSON(), password: undefined }, token }))
    } catch (error) {
      console.error("Login error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi đăng nhập: " + error.message, 500))
    }
  }

  // Get current user profile
  static async getProfile(req, res) {
    try {
      const userId = req.user.id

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

      return res.status(200).json(
        Response.success("Lấy thông tin người dùng thành công", {
          user,
          customer,
          points,
        }),
      )
    } catch (error) {
      console.error("Get profile error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy thông tin người dùng: " + error.message, 500))
    }
  }

  // Change password
  static async changePassword(req, res) {
    try {
      const userId = req.user.id
      const { currentPassword, newPassword } = req.body

      // Validate input
      if (!currentPassword || !newPassword) {
        return res.status(400).json(Response.error("Vui lòng cung cấp mật khẩu hiện tại và mật khẩu mới", 400))
      }

      // Get user
      const user = await User.findByPk(userId)
      if (!user) {
        return res.status(404).json(Response.error("Không tìm thấy thông tin người dùng", 404))
      }

      // Verify current password
      const isPasswordValid = await user.verifyPassword(currentPassword)
      if (!isPasswordValid) {
        return res.status(401).json(Response.error("Mật khẩu hiện tại không chính xác", 401))
      }

      // Update password
      user.password = newPassword
      await user.save()

      return res.status(200).json(Response.success("Đổi mật khẩu thành công"))
    } catch (error) {
      console.error("Change password error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi đổi mật khẩu: " + error.message, 500))
    }
  }
}

module.exports = AuthController
