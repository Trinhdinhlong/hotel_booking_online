// models/hoteluntility.model.js
const { DataTypes } = require("sequelize")

module.exports = (sequelize) => {
  const HotelUtility = sequelize.define(
    "HotelUtility",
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
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      type: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
    },
    {
      tableName: "hoteluntility",
      timestamps: false,
    },
  )

  return HotelUtility
}
