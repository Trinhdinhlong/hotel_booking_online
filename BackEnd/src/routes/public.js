// routes/public.js - Routes công khai (không cần đăng nhập)
const express = require("express")
const router = express.Router()
const HotelController = require("../controller/hotel.controller")
const RoomController = require("../controller/room.controller")
const RateController = require("../controller/rate.controller")

// ===== HOTEL BROWSING =====
// Get all active & approved hotels
router.get("/hotels", HotelController.getAllApprovedHotels)

// Search hotels
router.get("/hotels/search", HotelController.searchHotels)

// Filter hotels
router.post("/hotels/filter", HotelController.filterHotels)

// Get hotel details by ID
router.get("/hotels/:hotelId", HotelController.getHotelById)

// Get hotel reviews
router.get("/hotels/:hotelId/reviews", RateController.getHotelReviews)

// Get hotel rooms
router.get("/hotels/:hotelId/rooms", RoomController.getRoomsByHotel)

// Get room details
router.get("/rooms/:roomId", RoomController.getRoomById)

// ===== UTILITIES =====
// Get all utilities
router.get("/utilities", HotelController.getAllUtilities)

// Search rooms by address
router.get("/search/address", HotelController.searchRoomsByAddress)

// ===== GENERAL INFO =====
// Get popular destinations
router.get("/destinations", (req, res) => {
  res.json({
    message: "Popular destinations",
    data: [
      { name: "Hà Nội", hotels_count: 150 },
      { name: "TP. Hồ Chí Minh", hotels_count: 200 },
      { name: "Đà Nẵng", hotels_count: 80 },
      { name: "Nha Trang", hotels_count: 60 },
      { name: "Đà Lạt", hotels_count: 45 },
    ],
  })
})

// Get hotel amenities/utilities (deprecated - use /utilities instead)
router.get("/amenities", (req, res) => {
  res.json({
    message: "Hotel amenities - This endpoint is deprecated, use /utilities instead",
    data: [
      { name: "WiFi miễn phí", type: "amenity" },
      { name: "Hồ bơi", type: "facility" },
      { name: "Spa", type: "service" },
      { name: "Nhà hàng", type: "dining" },
      { name: "Phòng gym", type: "facility" },
      { name: "Bãi đỗ xe", type: "facility" },
      { name: "Dịch vụ phòng", type: "service" },
    ],
  })
})

module.exports = router
