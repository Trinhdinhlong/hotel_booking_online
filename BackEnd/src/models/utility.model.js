// models/utility.model.js
const { DataTypes } = require("sequelize")

module.exports = (sequelize) => {
  const Utility = sequelize.define(
    "Utility",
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
      type: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      icon: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
    },
    {
      tableName: "utility",
      timestamps: false,
    },
  )

  return Utility
}
