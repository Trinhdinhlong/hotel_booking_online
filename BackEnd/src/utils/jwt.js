// utils/jwt.js
const jwt = require("jsonwebtoken")
const Config = require("../config/config")
const Response = require("../utils/response")

/**
 * Hàm tạo JWT token
 * @param {Object} payload - Dữ liệu cần mã hóa (ví dụ: thông tin người dùng)
 * @param {String} expiresIn - Thời gian hết hạn của token (mặc định là "1d")
 * @returns {String} - JWT token đã được tạo
 */
const generateToken = (payload, expiresIn = Config.JWT_EXPIRES_IN) => {
  return jwt.sign(payload, Config.JWT_KEY, { expiresIn })
}

/**
 * Hàm kiểm tra và giải mã token
 * @param {String} token - JWT token cần xác thực
 * @returns {Object|null} - Trả về dữ liệu giải mã nếu hợp lệ, nếu không trả về null
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, Config.JWT_KEY)
  } catch (error) {
    return null // Trả về null nếu token không hợp lệ hoặc đã hết hạn
  }
}

/**
 * Middleware xác thực JWT
 * Dùng để bảo vệ các route yêu cầu đăng nhập
 */
const authenticateJWT = (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1] // Lấy token từ header Authorization (Bearer <token>)

  if (!token) {
    return res.status(401).json(Response.error("Bạn chưa đăng nhập. Vui lòng cung cấp token hợp lệ!", 401))
  }

  const decoded = verifyToken(token)

  if (!decoded) {
    return res
      .status(403)
      .json(Response.error("Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại!", 403))
  }

  req.user = decoded // Lưu thông tin người dùng vào request
  next()
}

/**
 * Middleware kiểm tra quyền Admin
 */
const requireAdmin = (req, res, next) => {
  if (req.user.role !== Config.ROLES.ADMIN) {
    return res
      .status(403)
      .json(Response.error("Bạn không có quyền thực hiện hành động này. Chỉ Admin mới có quyền.", 403))
  }
  next()
}

/**
 * Middleware kiểm tra quyền Business
 */
const requireBusiness = (req, res, next) => {
  if (req.user.role !== Config.ROLES.BUSINESS && req.user.role !== Config.ROLES.ADMIN) {
    return res
      .status(403)
      .json(Response.error("Bạn không có quyền thực hiện hành động này. Chỉ Business và Admin mới có quyền.", 403))
  }
  next()
}

/**
 * Middleware kiểm tra quyền User
 */
const requireUser = (req, res, next) => {
  if (req.user.role !== Config.ROLES.USER && req.user.role !== Config.ROLES.ADMIN) {
    return res
      .status(403)
      .json(Response.error("Bạn không có quyền thực hiện hành động này. Chỉ User và Admin mới có quyền.", 403))
  }
  next()
}

/**
 * Middleware kiểm tra quyền Admin hoặc chính chủ
 */
const requireAdminOrOwner = (userIdParam = "userId") => {
  return (req, res, next) => {
    const targetUserId = Number.parseInt(req.params[userIdParam])

    if (req.user.role === Config.ROLES.ADMIN || req.user.id === targetUserId) {
      next()
    } else {
      return res.status(403).json(Response.error("Bạn không có quyền thực hiện hành động này.", 403))
    }
  }
}

module.exports = {
  generateToken,
  verifyToken,
  authenticateJWT,
  requireAdmin,
  requireBusiness,
  requireUser,
  requireAdminOrOwner,
}
