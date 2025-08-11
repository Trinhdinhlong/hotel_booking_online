// models/rate.model.js
const { DataTypes } = require("sequelize")

module.exports = (sequelize) => {
  const Rate = sequelize.define(
    "Rate",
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
      userid: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      rating: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        validate: {
          min: 1,
          max: 5,
        },
      },
      status: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      comment: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: "rate",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: false,
      hooks: {
        beforeCreate: (rate) => {
          // Auto-set status based on rating
          if (!rate.status) {
            switch (rate.rating) {
              case 5:
                rate.status = "Excellent"
                break
              case 4:
                rate.status = "Good"
                break
              case 3:
                rate.status = "Average"
                break
              case 2:
                rate.status = "Poor"
                break
              case 1:
                rate.status = "Bad"
                break
              default:
                rate.status = "Average"
            }
          }
        },
        beforeUpdate: (rate) => {
          // Auto-update status when rating changes
          if (rate.changed("rating")) {
            switch (rate.rating) {
              case 5:
                rate.status = "Excellent"
                break
              case 4:
                rate.status = "Good"
                break
              case 3:
                rate.status = "Average"
                break
              case 2:
                rate.status = "Poor"
                break
              case 1:
                rate.status = "Bad"
                break
              default:
                rate.status = "Average"
            }
          }
        },
      },
    },
  )

  return Rate
}
