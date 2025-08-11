// models/hoteltountility.model.js
const { DataTypes } = require("sequelize")

module.exports = (sequelize) => {
  const HotelToUtility = sequelize.define(
    "HotelToUtility",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      hotelid: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      utilityid: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: "hoteltountility",
      timestamps: false,
      indexes: [
        {
          unique: true,
          fields: ["hotelid", "utilityid"],
          name: "unique_hotel_utility",
        },
      ],
    },
  )

  return HotelToUtility
}
