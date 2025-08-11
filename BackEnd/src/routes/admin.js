// routes/admin.js - Routes dành riêng cho Admin
const express = require("express")
const router = express.Router()
const UserController = require("../controller/user.controller")
const HotelController = require("../controller/hotel.controller")
const BookingHotelController = require("../controller/bookinghotel.controller")
const PointController = require("../controller/point.controller")
const DashboardController = require("../controller/dashboard.controller")
const { authenticateJWT, requireAdmin } = require("../utils/jwt")

// All routes require authentication and admin role
router.use(authenticateJWT)
router.use(requireAdmin)

// ===== DASHBOARD =====
router.get("/dashboard", DashboardController.getAdminDashboard)

// ===== USER MANAGEMENT =====
router.get("/users", UserController.getAllUsers)
router.get("/users/role/:roleId", UserController.getUsersByRole)
router.get("/users/:userId", UserController.getUserById)
router.put("/users/:userId/status", UserController.updateUserStatus)
router.put("/users/:userId/role", UserController.updateUserRole)
router.post("/users/:userId/points", PointController.addPointsToUser)

// ===== HOTEL MANAGEMENT =====
router.get("/hotels", HotelController.getAllHotels)
router.put("/hotels/:hotelId", HotelController.updateHotel)
router.delete("/hotels/:hotelId", HotelController.deleteHotel)
router.get("/hotels/:hotelId/stats", HotelController.getHotelBookingStats)
router.put("/hotels/:hotelId/approve", HotelController.approveHotel)

// ===== BOOKING MANAGEMENT =====
router.get("/bookings", BookingHotelController.getAllBookings)
router.post("/bookings", BookingHotelController.createBooking)
router.delete("/bookings/:bookingId", BookingHotelController.cancelBooking)

module.exports = router
