const express = require('express');
const { Expense, Category, Project } = require('../models');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/expenses
router.get('/', authenticate, async (req, res) => {
  try {
    const { project_id, category_id, date_from, date_to } = req.query;
    const where = {};
    if (project_id) where.project_id = project_id;
    if (category_id) where.category_id = category_id;
    if (date_from || date_to) {
      const { Op } = require('sequelize');
      where.date = {};
      if (date_from) where.date[Op.gte] = date_from;
      if (date_to) where.date[Op.lte] = date_to;
    }

    const expenses = await Expense.findAll({
      where,
      include: [
        { model: Category, as: 'category' },
        { model: Project, as: 'project', attributes: ['id', 'name'] },
      ],
      order: [['date', 'DESC']],
    });

    res.json(expenses);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener gastos' });
  }
});

// POST /api/expenses
router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { project_id, category_id, amount, date, description, responsible } = req.body;
    if (!project_id || !category_id || !amount || !date) {
      return res.status(400).json({ error: 'Proyecto, categoría, monto y fecha son requeridos' });
    }

    const expense = await Expense.create({ project_id, category_id, amount, date, description, responsible });
    const full = await Expense.findByPk(expense.id, {
      include: [{ model: Category, as: 'category' }, { model: Project, as: 'project', attributes: ['id', 'name'] }],
    });
    res.status(201).json(full);
  } catch (err) {
    res.status(500).json({ error: 'Error al crear gasto' });
  }
});

// PUT /api/expenses/:id
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const expense = await Expense.findByPk(req.params.id);
    if (!expense) return res.status(404).json({ error: 'Gasto no encontrado' });

    const { project_id, category_id, amount, date, description, responsible } = req.body;
    await expense.update({ project_id, category_id, amount, date, description, responsible });

    const full = await Expense.findByPk(expense.id, {
      include: [{ model: Category, as: 'category' }, { model: Project, as: 'project', attributes: ['id', 'name'] }],
    });
    res.json(full);
  } catch (err) {
    res.status(500).json({ error: 'Error al actualizar gasto' });
  }
});

// DELETE /api/expenses/:id
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const expense = await Expense.findByPk(req.params.id);
    if (!expense) return res.status(404).json({ error: 'Gasto no encontrado' });

    await expense.destroy();
    res.json({ message: 'Gasto eliminado' });
  } catch (err) {
    res.status(500).json({ error: 'Error al eliminar gasto' });
  }
});

module.exports = router;
