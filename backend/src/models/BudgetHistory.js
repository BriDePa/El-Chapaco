const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BudgetHistory = sequelize.define('BudgetHistory', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  project_id: { type: DataTypes.INTEGER, allowNull: false },
  amount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
  note: { type: DataTypes.STRING(255) },
  date: { type: DataTypes.DATEONLY, allowNull: false },
}, { tableName: 'budget_history', timestamps: true, updatedAt: false });

module.exports = BudgetHistory;
