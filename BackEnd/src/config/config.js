// config/config.js
require("dotenv").config()

module.exports = {
  PORT: process.env.PORT || 3000,
  JWT_KEY: process.env.JWT_SECRET || "your-secret-key",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1d",
  SALT_ROUNDS: 10,
  ROLES: {
    ADMIN: 1,
    BUSINESS: 2,
    USER: 3,
  },
}
