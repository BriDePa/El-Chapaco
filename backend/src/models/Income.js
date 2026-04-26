const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Income = sequelize.define('Income', {
  id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  project_id:  { type: DataTypes.INTEGER, allowNull: false },
  amount:      { type: DataTypes.DECIMAL(15, 2), allowNull: false },
  date:        { type: DataTypes.DATEONLY, allowNull: false },
  description: { type: DataTypes.TEXT },
  source:      { type: DataTypes.STRING(150) }, // origen del ingreso
  responsible: { type: DataTypes.STRING(100) },
}, { tableName: 'incomes', timestamps: true });

module.exports = Income;
