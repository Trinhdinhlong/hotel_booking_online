// models/imagehotel.model.js
const { DataTypes } = require("sequelize")

module.exports = (sequelize) => {
  const ImageHotel = sequelize.define(
    "ImageHotel",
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
        type: DataTypes.STRING(255),
        allowNull: false,
      },
    },
    {
      tableName: "imagehotel",
      timestamps: false,
    },
  )

  return ImageHotel
}
