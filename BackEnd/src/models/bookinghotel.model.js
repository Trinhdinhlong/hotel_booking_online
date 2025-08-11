// models/bookinghotel.model.js
const { DataTypes } = require("sequelize")

module.exports = (sequelize) => {
  const BookingHotel = sequelize.define(
    "BookingHotel",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      userid: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      roomid: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      roomquanlity: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      total_price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      start_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      end_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("pending", "confirmed", "cancelled", "completed"),
        defaultValue: "pending",
      },
    },
    {
      tableName: "bookinghotel",
      timestamps: true,
      createdAt: "create_at",
      updatedAt: "update_at",
    },
  )

  return BookingHotel
}
