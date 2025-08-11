// config/multer.js
const multer = require("multer")
const path = require("path")
const fs = require("fs")

// Ensure upload directories exist
const ensureDirectoryExists = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true })
  }
}

// Hotel images storage configuration
const hotelStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "../public/uploads/hotels")
    ensureDirectoryExists(uploadPath)
    cb(null, uploadPath)
  },
  filename: (req, file, cb) => {
    const hotelId = req.params.hotelId || "unknown"
    const timestamp = Date.now()
    const ext = path.extname(file.originalname)
    cb(null, `hotel_${hotelId}_${timestamp}${ext}`)
  },
})

// User profile image storage configuration
const userStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "../public/uploads/users")
    ensureDirectoryExists(uploadPath)
    cb(null, uploadPath)
  },
  filename: (req, file, cb) => {
    const userId = req.user.id
    const timestamp = Date.now()
    const ext = path.extname(file.originalname)
    cb(null, `user_${userId}_${timestamp}${ext}`)
  },
})

// File filter for images
const imageFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
  const mimetype = allowedTypes.test(file.mimetype)

  if (mimetype && extname) {
    return cb(null, true)
  } else {
    cb(new Error("Chỉ chấp nhận file ảnh (jpeg, jpg, png, gif, webp)"))
  }
}

// Hotel image upload configuration
const uploadHotelImages = multer({
  storage: hotelStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB per file
    files: 10, // Maximum 10 files
  },
  fileFilter: imageFilter,
})

// User profile image upload configuration
const uploadUserImage = multer({
  storage: userStorage,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2MB
  },
  fileFilter: imageFilter,
})

module.exports = {
  uploadHotelImages,
  uploadUserImage,
}
