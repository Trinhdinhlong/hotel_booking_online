// models/hotel.model.js
const { DataTypes } = require("sequelize")

module.exports = (sequelize) => {
  const Hotel = sequelize.define(
    "Hotel",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      address: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      start_checkin: {
        type: DataTypes.TIME,
        allowNull: true,
      },
      end_checkin: {
        type: DataTypes.TIME,
        allowNull: true,
      },
      start_checkout: {
        type: DataTypes.TIME,
        allowNull: true,
      },
      end_checkout: {
        type: DataTypes.TIME,
        allowNull: true,
      },
      link: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      userid: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      rateid: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "pending", // khi business tạo mới sẽ là pending
      },
    },
    {
      tableName: "hotel",
      timestamps: true,
      createdAt: "create_at",
      updatedAt: "update_at",
    },
  )

  return Hotel
}
