// models/index.js
const { Sequelize } = require("sequelize")
const Config = require("../config/config")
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

// Import models
const Role = require("./role.model")(sequelize)
const User = require("./user.model")(sequelize)
const Customer = require("./customer.model")(sequelize)
const Point = require("./point.model")(sequelize)
const Hotel = require("./hotel.model")(sequelize)
const Room = require("./room.model")(sequelize)
const ImageHotel = require("./imagehotel.model")(sequelize)
const Utility = require("./utility.model")(sequelize)
const HotelToUtility = require("./hoteltountility.model")(sequelize)
const Rate = require("./rate.model")(sequelize)
const BookingHotel = require("./bookinghotel.model")(sequelize)
const HotelUntility = require("./hoteluntility.model")(sequelize) // Thêm dòng này nếu dùng bảng hoteluntility

// Define associations
// User - Role
User.belongsTo(Role, { foreignKey: "roleid" })
Role.hasMany(User, { foreignKey: "roleid" })

// User - Customer
User.hasOne(Customer, { foreignKey: "userid" })
Customer.belongsTo(User, { foreignKey: "userid" })

// User - Point
User.hasOne(Point, { foreignKey: "userid" })
Point.belongsTo(User, { foreignKey: "userid" })

// User - Hotel (as owner)
User.hasMany(Hotel, { foreignKey: "userid" })
Hotel.belongsTo(User, { foreignKey: "userid" })

// Hotel - Room
Hotel.hasMany(Room, { foreignKey: "hotelid" })
Room.belongsTo(Hotel, { foreignKey: "hotelid" })

// Hotel - ImageHotel
Hotel.hasMany(ImageHotel, { foreignKey: "hotelid" })
ImageHotel.belongsTo(Hotel, { foreignKey: "hotelid" })

// Hotel - Utility (Many-to-Many through HotelToUtility)
Hotel.belongsToMany(Utility, {
  through: HotelToUtility,
  foreignKey: "hotelid",
  otherKey: "utilityid",
  as: "Utilities",
})
Utility.belongsToMany(Hotel, {
  through: HotelToUtility,
  foreignKey: "utilityid",
  otherKey: "hotelid",
  as: "Hotels",
})

// Direct associations for HotelToUtility
Hotel.hasMany(HotelToUtility, { foreignKey: "hotelid" })
HotelToUtility.belongsTo(Hotel, { foreignKey: "hotelid" })
Utility.hasMany(HotelToUtility, { foreignKey: "utilityid" })
HotelToUtility.belongsTo(Utility, { foreignKey: "utilityid" })

// Hotel - Rate
Hotel.hasMany(Rate, { foreignKey: "hotelid" })
Rate.belongsTo(Hotel, { foreignKey: "hotelid" })

// User - Rate
User.hasMany(Rate, { foreignKey: "userid" })
Rate.belongsTo(User, { foreignKey: "userid" })

// Hotel - Rate (for average rating)
Hotel.belongsTo(Rate, { foreignKey: "rateid" })

// User - BookingHotel
User.hasMany(BookingHotel, { foreignKey: "userid" })
BookingHotel.belongsTo(User, { foreignKey: "userid" })

// Room - BookingHotel (updated)
Room.hasMany(BookingHotel, { foreignKey: "roomid" })
BookingHotel.belongsTo(Room, { foreignKey: "roomid" })

// Hotel - HotelUntility (nếu dùng)
Hotel.hasMany(HotelUntility, { foreignKey: "hotelid" })
HotelUntility.belongsTo(Hotel, { foreignKey: "hotelid" })

/**
 * Initialize default roles in the database
 */
const initializeRoles = async () => {
  try {
    // Define default roles with their IDs
    const defaultRoles = [
      { id: Config.ROLES.ADMIN, name: "admin" },
      { id: Config.ROLES.BUSINESS, name: "business" },
      { id: Config.ROLES.USER, name: "user" },
    ]

    // Create each role if it doesn't exist
    for (const roleData of defaultRoles) {
      const [role, created] = await Role.findOrCreate({
        where: { id: roleData.id },
        defaults: { name: roleData.name },
      })

      if (created) {
        console.log(`Role '${roleData.name}' created with ID ${roleData.id}`)
      }
    }

    console.log("Roles initialized successfully")
  } catch (error) {
    console.error("Error initializing roles:", error)
    throw error
  }
}

module.exports = {
  sequelize,
  testConnection,
  initializeRoles,
  Role,
  User,
  Customer,
  Point,
  Hotel,
  Room,
  ImageHotel,
  Utility,
  HotelToUtility,
  Rate,
  BookingHotel,
  HotelUntility, // Thêm dòng này nếu dùng bảng hoteluntility
}
