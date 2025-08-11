// routes/auth.js
const express = require("express")
const router = express.Router()
const AuthController = require("../controller/auth.controller")
const { authenticateJWT } = require("../utils/jwt")

// Register a new user
router.post("/register", AuthController.register)

// Login
router.post("/login", AuthController.login)

// Get current user profile (requires authentication)
router.get("/profile", authenticateJWT, AuthController.getProfile)

// Change password (requires authentication)
router.post("/change-password", authenticateJWT, AuthController.changePassword)

module.exports = router
