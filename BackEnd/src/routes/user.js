// routes/user.js
const express = require("express")
const router = express.Router()
const UserController = require("../controller/user.controller")
const BookingHotelController = require("../controller/bookinghotel.controller")
const RateController = require("../controller/rate.controller")
const PointController = require("../controller/point.controller")
const DashboardController = require("../controller/dashboard.controller")
const { authenticateJWT, requireUser } = require("../utils/jwt")

// Thêm import multer config
const { uploadUserImage } = require("../config/multer")

// All routes require authentication
router.use(authenticateJWT)

// ===== DASHBOARD =====
router.get("/dashboard", requireUser, DashboardController.getUserDashboard)

// ===== PROFILE MANAGEMENT =====
router.put("/profile", uploadUserImage.single("image"), UserController.updateProfile)
router.delete("/profile/image", UserController.deleteProfileImage)

// ===== BOOKING MANAGEMENT =====
router.get("/bookings", requireUser, BookingHotelController.getUserBookings)
router.post("/bookings", requireUser, BookingHotelController.createBooking)
router.get("/bookings/:bookingId", BookingHotelController.getBookingById)
router.put("/bookings/:bookingId/status", BookingHotelController.updateBookingStatus)
router.delete("/bookings/:bookingId", BookingHotelController.cancelBooking)

// ===== POINTS MANAGEMENT =====
router.get("/points", requireUser, PointController.getUserPoints)
router.get("/points/history", requireUser, PointController.getPointsHistory)
router.post("/points/use", requireUser, PointController.usePoints)

// ===== REVIEWS =====
router.get("/reviews", requireUser, RateController.getUserReviews)
router.post("/hotels/:hotelId/reviews", requireUser, RateController.createReview)
router.put("/reviews/:reviewId", requireUser, RateController.updateReview)
router.delete("/reviews/:reviewId", RateController.deleteReview)

module.exports = router
