const express = require('express');
const { Project, Expense, Category, BudgetHistory, Income } = require('../models');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/reports/summary
router.get('/summary', authenticate, async (req, res) => {
  try {
    const projects = await Project.findAll({
      where: { status: 'active' },
      include: [
        { model: BudgetHistory, as: 'budgetHistory', attributes: ['amount'] },
        { model: Expense,       as: 'expenses',      attributes: ['amount'] },
        { model: Income,        as: 'incomes',        attributes: ['amount'] },
      ],
    });

    let totalBudget = 0, totalExpenses = 0, totalIncomes = 0;
    const projectSummaries = [];

    for (const proj of projects) {
      const data     = proj.toJSON();
      const budget   = parseFloat(data.budget_initial) + data.budgetHistory.reduce((s, b) => s + parseFloat(b.amount), 0);
      const expenses = data.expenses.reduce((s, e) => s + parseFloat(e.amount), 0);
      const incomes  = data.incomes.reduce((s, i) => s + parseFloat(i.amount), 0);
      totalBudget   += budget;
      totalExpenses += expenses;
      totalIncomes  += incomes;
      projectSummaries.push({
        id: data.id, name: data.name, budget, expenses, incomes,
        balance:    incomes - expenses,
        remaining:  budget - expenses,
        percentage: budget > 0 ? Math.round((expenses / budget) * 10000) / 100 : 0,
        alert:      budget > 0 && (expenses / budget) >= 0.6,
      });
    }

    res.json({
      total_budget:    totalBudget,
      total_expenses:  totalExpenses,
      total_incomes:   totalIncomes,
      total_balance:   totalIncomes - totalExpenses,
      total_remaining: totalBudget - totalExpenses,
      projects:        projectSummaries,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener resumen' });
  }
});

// GET /api/reports/expenses-by-category
router.get('/expenses-by-category', authenticate, async (req, res) => {
  try {
    const { project_id, date_from, date_to } = req.query;
    const where = {};
    if (project_id) where.project_id = project_id;
    if (date_from || date_to) {
      const { Op } = require('sequelize');
      where.date = {};
      if (date_from) where.date[Op.gte] = date_from;
      if (date_to)   where.date[Op.lte] = date_to;
    }
    const expenses = await Expense.findAll({ where, include: [{ model: Category, as: 'category' }] });
    const byCat = {};
    for (const e of expenses) {
      const id = e.category_id;
      if (!byCat[id]) byCat[id] = { id, name: e.category.name, color: e.category.color, total: 0 };
      byCat[id].total += parseFloat(e.amount);
    }
    res.json(Object.values(byCat).sort((a, b) => b.total - a.total));
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener reporte por categoría' });
  }
});

// GET /api/reports/expenses-by-month
router.get('/expenses-by-month', authenticate, async (req, res) => {
  try {
    const { project_id } = req.query;
    const { sequelize } = require('../models');

    // Construir query sin parámetro undefined
    let sql = `SELECT DATE_FORMAT(date, '%Y-%m') as month, SUM(amount) as total
               FROM expenses`;
    const replacements = {};
    if (project_id) {
      sql += ' WHERE project_id = :project_id';
      replacements.project_id = project_id;
    }
    sql += ' GROUP BY month ORDER BY month ASC LIMIT 12';

    const results = await sequelize.query(sql, {
      replacements,
      type: sequelize.QueryTypes.SELECT,
    });
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener reporte mensual' });
  }
});

// GET /api/reports/incomes-by-month
router.get('/incomes-by-month', authenticate, async (req, res) => {
  try {
    const { project_id } = req.query;
    const { sequelize } = require('../models');

    let sql = `SELECT DATE_FORMAT(date, '%Y-%m') as month, SUM(amount) as total
               FROM incomes`;
    const replacements = {};
    if (project_id) {
      sql += ' WHERE project_id = :project_id';
      replacements.project_id = project_id;
    }
    sql += ' GROUP BY month ORDER BY month ASC LIMIT 12';

    const results = await sequelize.query(sql, {
      replacements,
      type: sequelize.QueryTypes.SELECT,
    });
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener reporte mensual de ingresos' });
  }
});

// GET /api/reports/pdf/:projectId
router.get('/pdf/:projectId', authenticate, async (req, res) => {
  try {
    const generatePDF = require('../services/pdf');
    const { date_from, date_to } = req.query;
    const pdfBuffer = await generatePDF(req.params.projectId, { date_from, date_to });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="reporte-obra-${req.params.projectId}.pdf"`);
    res.send(pdfBuffer);
  } catch (err) {
    console.error('PDF error:', err);
    res.status(500).json({ error: 'Error al generar PDF: ' + err.message });
  }
});

module.exports = router;
