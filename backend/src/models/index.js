const sequelize = require('../config/database');
const User          = require('./User');
const Project       = require('./Project');
const BudgetHistory = require('./BudgetHistory');
const Category      = require('./Category');
const Expense       = require('./Expense');
const Income        = require('./Income');

Project.hasMany(BudgetHistory, { foreignKey: 'project_id', as: 'budgetHistory' });
BudgetHistory.belongsTo(Project, { foreignKey: 'project_id' });

Project.hasMany(Expense, { foreignKey: 'project_id', as: 'expenses' });
Expense.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

Category.hasMany(Expense, { foreignKey: 'category_id', as: 'expenses' });
Expense.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

Project.hasMany(Income, { foreignKey: 'project_id', as: 'incomes' });
Income.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

module.exports = { sequelize, User, Project, BudgetHistory, Category, Expense, Income };
