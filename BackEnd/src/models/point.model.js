// models/point.model.js
const { DataTypes } = require("sequelize")

module.exports = (sequelize) => {
  const Point = sequelize.define(
    "Point",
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
      point: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      start_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      history_point: {
        type: DataTypes.TEXT,
        allowNull: true,
        get() {
          const rawValue = this.getDataValue("history_point")
          if (!rawValue) return []

          try {
            return JSON.parse(rawValue)
          } catch (error) {
            // If not valid JSON, return array with one item
            return [
              {
                date: new Date(),
                points: this.getDataValue("point") || 0,
                reason: "Initial points",
              },
            ]
          }
        },
        set(value) {
          if (typeof value === "string") {
            // If already a string, check if it's JSON
            try {
              JSON.parse(value)
              this.setDataValue("history_point", value)
            } catch (e) {
              // If not JSON, convert to JSON array
              this.setDataValue(
                "history_point",
                JSON.stringify([
                  {
                    date: new Date(),
                    points: this.getDataValue("point") || 0,
                    reason: value,
                  },
                ]),
              )
            }
          } else {
            // If array or object, convert to JSON string
            this.setDataValue("history_point", JSON.stringify(value))
          }
        },
      },
    },
    {
      tableName: "point",
      timestamps: false,
    },
  )

  return Point
}
