const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Project = sequelize.define('Project', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(150), allowNull: false },
  location: { type: DataTypes.STRING(200) },
  responsible: { type: DataTypes.STRING(100) },
  start_date: { type: DataTypes.DATEONLY },
  end_date_est: { type: DataTypes.DATEONLY },
  budget_initial: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
  status: { type: DataTypes.ENUM('active', 'archived'), defaultValue: 'active' },
}, { tableName: 'projects', timestamps: true });

module.exports = Project;
