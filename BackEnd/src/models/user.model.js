// models/user.model.js
const { DataTypes } = require("sequelize")
const bcrypt = require("bcrypt")
const Config = require("../config/config")

module.exports = (sequelize) => {
  const User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      username: {
        type: DataTypes.STRING(50),
        allowNull: false,
        // unique: true,
      },
      email: {
        type: DataTypes.STRING(100),
        allowNull: false,
        // unique: true,
      },
      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      roleid: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      tableName: "user",
      timestamps: true,
      createdAt: "create_at",
      updatedAt: "update_at",
    },
  )

  // Hash password before saving
  User.beforeCreate(async (user) => {
    user.password = await bcrypt.hash(user.password, Config.SALT_ROUNDS)
  })

  // Hash password before update if changed
  User.beforeUpdate(async (user) => {
    if (user.changed("password")) {
      user.password = await bcrypt.hash(user.password, Config.SALT_ROUNDS)
    }
  })

  // Instance method to verify password
  User.prototype.verifyPassword = async function (password) {
    return bcrypt.compare(password, this.password)
  }

  return User
}
