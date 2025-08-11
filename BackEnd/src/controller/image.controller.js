// controller/image.controller.js
const { ImageHotel, Hotel, Customer, User } = require("../models")
const Response = require("../utils/response")
const Config = require("../config/config")
const fs = require("fs")
const path = require("path")

class ImageController {
  // Serve hotel image with access control
  static async getHotelImage(req, res) {
    try {
      const { filename } = req.params;
  
      // Kiểm tra ảnh có tồn tại trong database
      const imageRecord = await ImageHotel.findOne({
        where: { name: filename },
      });
  
      if (!imageRecord) {
        return res.status(404).json(Response.error("Không tìm thấy hình ảnh", 404));
      }
  
      // Trả file ảnh
      const filePath = path.join(__dirname, "../public/uploads/hotels", filename);
      console.log("Image filename:", filename);
      console.log("Image record:", imageRecord);
      console.log("File path:", filePath);
  
      if (!fs.existsSync(filePath)) {
        return res.status(404).json(Response.error("File hình ảnh không tồn tại", 404));
      }
  
      res.sendFile(filePath);
    } catch (error) {
      console.error("Get hotel image error:", error);
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi truy cập hình ảnh: " + error.message, 500));
    }
  }
  

  // Serve user profile image with access control
  static async getUserImage(req, res) {
    try {
      const { filename } = req.params

      // Extract user ID from filename (format: user_123_timestamp.ext)
      const userIdMatch = filename.match(/^user_(\d+)_/)
      if (!userIdMatch) {
        return res.status(400).json(Response.error("Tên file không hợp lệ", 400))
      }

      const imageUserId = Number.parseInt(userIdMatch[1])

      // Check if user exists and image belongs to them
      const customer = await Customer.findOne({
        where: {
          userid: imageUserId,
          image: filename,
        },
        include: [
          {
            model: User,
            attributes: ["id", "active"],
          },
        ],
      })

      if (!customer) {
        return res.status(404).json(Response.error("Không tìm thấy hình ảnh", 404))
      }

      // Check if user is active
      if (!customer.User.active) {
        // Only the user themselves and admin can see inactive user images
        if (!req.user || (req.user.role !== Config.ROLES.ADMIN && req.user.id !== imageUserId)) {
          return res.status(403).json(Response.error("Không có quyền truy cập hình ảnh này", 403))
        }
      }

      // Privacy check: Only the user themselves, admin, or public access can view
      // For now, we'll allow public access to active user profile images
      // You can modify this logic based on your privacy requirements

      // Serve the file
      const filePath = path.join(__dirname, "../public/uploads/users", filename)

      if (!fs.existsSync(filePath)) {
        return res.status(404).json(Response.error("File hình ảnh không tồn tại", 404))
      }

      res.sendFile(filePath)
    } catch (error) {
      console.error("Get user image error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi truy cập hình ảnh: " + error.message, 500))
    }
  }

  // Get image info (metadata)
  static async getImageInfo(req, res) {
    try {
      const { type, filename } = req.params

      if (type === "hotel") {
        const imageRecord = await ImageHotel.findOne({
          where: { name: filename },
          include: [
            {
              model: Hotel,
              attributes: ["id", "name", "userid", "active"],
            },
          ],
        })

        if (!imageRecord) {
          return res.status(404).json(Response.error("Không tìm thấy hình ảnh", 404))
        }

        // Check permissions
        if (!imageRecord.Hotel.active) {
          if (!req.user || (req.user.role !== Config.ROLES.ADMIN && req.user.id !== imageRecord.Hotel.userid)) {
            return res.status(403).json(Response.error("Không có quyền truy cập thông tin hình ảnh này", 403))
          }
        }

        const filePath = path.join(__dirname, "../public/uploads/hotels", filename)
        const stats = fs.existsSync(filePath) ? fs.statSync(filePath) : null

        return res.status(200).json(
          Response.success("Lấy thông tin hình ảnh thành công", {
            id: imageRecord.id,
            filename: imageRecord.name,
            hotel: {
              id: imageRecord.Hotel.id,
              name: imageRecord.Hotel.name,
            },
            url: `/uploads/hotels/${filename}`,
            exists: !!stats,
            size: stats ? stats.size : null,
            created: stats ? stats.birthtime : null,
          }),
        )
      } else if (type === "user") {
        const userIdMatch = filename.match(/^user_(\d+)_/)
        if (!userIdMatch) {
          return res.status(400).json(Response.error("Tên file không hợp lệ", 400))
        }

        const imageUserId = Number.parseInt(userIdMatch[1])
        const customer = await Customer.findOne({
          where: {
            userid: imageUserId,
            image: filename,
          },
          include: [
            {
              model: User,
              attributes: ["id", "username", "active"],
            },
          ],
        })

        if (!customer) {
          return res.status(404).json(Response.error("Không tìm thấy hình ảnh", 404))
        }

        // Check permissions
        if (
          !customer.User.active ||
          (req.user && req.user.id !== imageUserId && req.user.role !== Config.ROLES.ADMIN)
        ) {
          return res.status(403).json(Response.error("Không có quyền truy cập thông tin hình ảnh này", 403))
        }

        const filePath = path.join(__dirname, "../public/uploads/users", filename)
        const stats = fs.existsSync(filePath) ? fs.statSync(filePath) : null

        return res.status(200).json(
          Response.success("Lấy thông tin hình ảnh thành công", {
            filename: filename,
            user: {
              id: customer.User.id,
              username: customer.User.username,
            },
            url: `/uploads/users/${filename}`,
            exists: !!stats,
            size: stats ? stats.size : null,
            created: stats ? stats.birthtime : null,
          }),
        )
      } else {
        return res.status(400).json(Response.error("Loại hình ảnh không hợp lệ", 400))
      }
    } catch (error) {
      console.error("Get image info error:", error)
      return res.status(500).json(Response.error("Đã xảy ra lỗi khi lấy thông tin hình ảnh: " + error.message, 500))
    }
  }
}

module.exports = ImageController
