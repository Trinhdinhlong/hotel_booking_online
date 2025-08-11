// index.js
const express = require("express")
const cors = require("cors")
const morgan = require("morgan")
const { testConnection, sequelize, initializeRoles } = require("./models")
require("dotenv").config()
const path = require("path")

// Import routes
const authRoutes = require("./routes/auth")
const publicRoutes = require("./routes/public")
const adminRoutes = require("./routes/admin")
const businessRoutes = require("./routes/business")
const userRoutes = require("./routes/user")
const imageRoutes = require("./routes/image")

// Initialize express app
const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(morgan("dev"))

// Serve static files
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")))

// Routes
app.use("/api/auth", authRoutes) // Authentication routes
app.use("/api/public", publicRoutes) // Public routes (no auth required)
app.use("/api/admin", adminRoutes) // Admin only routes
app.use("/api/business", businessRoutes) // Business only routes
app.use("/api/user", userRoutes) // User only routes
app.use("/api/images", imageRoutes) // Image access routes

// Root route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Hotel Booking API",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth - Authentication endpoints",
      public: "/api/public - Public hotel browsing",
      admin: "/api/admin - Admin management panel",
      business: "/api/business - Business hotel management",
      user: "/api/user - User bookings and profile",
    },
    roles: {
      admin: "Full system access and management",
      business: "Hotel and booking management",
      user: "Booking, reviews and profile management",
    },
    features: [
      "JWT Authentication",
      "Role-based Access Control",
      "Hotel Management",
      "Booking System",
      "Review System",
      "Points System",
      "Dashboard Analytics",
    ],
  })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({
    status: 500,
    message: "Something went wrong!",
    data: null,
  })
})

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    status: 404,
    message: "Route not found",
    data: null,
  })
})

// Initialize database and start server
const startServer = async () => {
  try {
    // Test database connection
    const dbConnected = await testConnection()

    if (!dbConnected) {
      console.error("Failed to connect to database. Exiting...")
      process.exit(1)
    }

    // Sync models with database
    await sequelize.sync({ alter: true })
    console.log("Database synchronized")

    // Initialize roles
    await initializeRoles()

    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`)
      console.log(`📚 API Documentation:`)
      console.log(`   - Auth: http://localhost:${PORT}/api/auth`)
      console.log(`   - Public: http://localhost:${PORT}/api/public`)
      console.log(`   - Admin: http://localhost:${PORT}/api/admin`)
      console.log(`   - Business: http://localhost:${PORT}/api/business`)
      console.log(`   - User: http://localhost:${PORT}/api/user`)
      console.log(`🏠 Root: http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error("Error starting server:", error)
    process.exit(1)
  }
}

startServer()
