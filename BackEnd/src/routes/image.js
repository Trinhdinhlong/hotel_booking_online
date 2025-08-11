// routes/image.js - Routes cho truy cập hình ảnh
const express = require("express")
const router = express.Router()
const ImageController = require("../controller/image.controller")
const { authenticateJWT } = require("../utils/jwt")

// Serve hotel images (public for active hotels, restricted for inactive)
router.get("/hotels/:filename", (req, res, next) => {
    console.log("✅ ĐÃ VÀO ĐƯỢC ROUTE");
    next(); // tiếp tục tới controller
  }, ImageController.getHotelImage);
  
// Serve user profile images (public for active users)
router.get("/users/:filename", ImageController.getUserImage)

// Get image metadata/info
router.get("/info/:type/:filename", authenticateJWT, ImageController.getImageInfo)

module.exports = router
