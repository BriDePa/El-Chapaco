const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Category = sequelize.define('Category', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  color: { type: DataTypes.STRING(7), defaultValue: '#6B7280' },
  is_active: { type: DataTypes.TINYINT(1), defaultValue: 1 },
}, { tableName: 'categories', timestamps: true, updatedAt: false });

module.exports = Category;
