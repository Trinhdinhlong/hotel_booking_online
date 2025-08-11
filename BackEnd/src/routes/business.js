// routes/business.js - Routes dành riêng cho Business
const express = require("express")
const router = express.Router()
const HotelController = require("../controller/hotel.controller")
const BookingHotelController = require("../controller/bookinghotel.controller")
const RoomController = require("../controller/room.controller")
const DashboardController = require("../controller/dashboard.controller")
const { authenticateJWT, requireBusiness } = require("../utils/jwt")

// Thêm import multer config
const { uploadHotelImages } = require("../config/multer")

// All routes require authentication and business role
router.use(authenticateJWT)
router.use(requireBusiness)

// ===== DASHBOARD =====
router.get("/dashboard", DashboardController.getBusinessDashboard)

// ===== HOTEL MANAGEMENT =====
router.get("/hotels", HotelController.getHotelsByBusinessUser)
router.post("/hotels", uploadHotelImages.array("images", 10), HotelController.createHotel)
router.put("/hotels/:hotelId", HotelController.updateHotel)
router.delete("/hotels/:hotelId", HotelController.deleteHotel)

// ===== HOTEL IMAGES =====
router.post("/hotels/:hotelId/images", uploadHotelImages.array("images", 10), HotelController.uploadImages)
router.delete("/hotels/images/:imageId", HotelController.deleteHotelImage)

// ===== HOTEL UTILITIES =====
router.post("/hotels/:hotelId/utilities", HotelController.addHotelUtility)
router.delete("/hotels/:hotelId/utilities/:utilityId", HotelController.removeHotelUtility)

// ===== ROOM MANAGEMENT =====
router.get("/hotels/:hotelId/rooms", RoomController.getRoomsByHotel)
router.post("/hotels/:hotelId/rooms", RoomController.createRoom)
router.put("/rooms/:roomId", RoomController.updateRoom)
router.delete("/rooms/:roomId", RoomController.deleteRoom)

// ===== BOOKING MANAGEMENT =====
router.get("/hotels/:hotelId/bookings", BookingHotelController.getHotelBookings)
router.get("/bookings/:bookingId", BookingHotelController.getBookingById)
router.put("/bookings/:bookingId/status", BookingHotelController.updateBookingStatus)

// ===== STATISTICS =====
router.get("/hotels/:hotelId/stats", HotelController.getHotelBookingStats)

module.exports = router
