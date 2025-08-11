// config/database.js
const { Sequelize } = require("sequelize")
require("dotenv").config()

// Create Sequelize instance
const sequelize = new Sequelize(
  process.env.DB_NAME || "hotel_management",
  process.env.DB_USER || "root",
  process.env.DB_PASSWORD || "",
  {
    host: process.env.DB_HOST || "localhost",
    dialect: "mysql",
    logging: process.env.NODE_ENV === "development" ? console.log : false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  },
)

// Test the connection
const testConnection = async () => {
  try {
    await sequelize.authenticate()
    console.log("Database connection established successfully")
    return true
  } catch (error) {
    console.error("Database connection failed:", error.message)
    return false
  }
}

module.exports = {
  sequelize,
  testConnection,
}
