const express = require('express');
const { Op } = require('sequelize');
const { Project, BudgetHistory, Expense, Category } = require('../models');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/projects - Listar proyectos
router.get('/', authenticate, async (req, res) => {
  try {
    const { status } = req.query;
    const where = status ? { status } : {};

    const projects = await Project.findAll({
      where,
      include: [
        { model: BudgetHistory, as: 'budgetHistory', attributes: ['amount', 'note', 'date'] },
        {
          model: Expense,
          as: 'expenses',
          attributes: ['amount'],
          required: false,
        },
      ],
      order: [['created_at', 'DESC']],
    });

    // Calcular totales por proyecto
    const result = projects.map((p) => {
      const data = p.toJSON();
      const totalExpenses = data.expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
      const totalBudget = data.budgetHistory.reduce((sum, b) => sum + parseFloat(b.amount), 0) + parseFloat(data.budget_initial);
      const percentage = totalBudget > 0 ? (totalExpenses / totalBudget) * 100 : 0;

      return {
        ...data,
        total_expenses: totalExpenses,
        total_budget: totalBudget,
        budget_percentage: Math.round(percentage * 100) / 100,
        alert: percentage >= 60,
      };
    });

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener proyectos' });
  }
});

// GET /api/projects/:id
router.get('/:id', authenticate, async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [
        { model: BudgetHistory, as: 'budgetHistory' },
        { model: Expense, as: 'expenses', include: [{ model: Category, as: 'category' }] },
      ],
    });
    if (!project) return res.status(404).json({ error: 'Proyecto no encontrado' });
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener proyecto' });
  }
});

// POST /api/projects - Crear proyecto
router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, location, responsible, start_date, end_date_est, budget_initial } = req.body;
    if (!name) return res.status(400).json({ error: 'El nombre es requerido' });

    const project = await Project.create({ name, location, responsible, start_date, end_date_est, budget_initial: budget_initial || 0 });
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: 'Error al crear proyecto' });
  }
});

// PUT /api/projects/:id - Editar proyecto
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ error: 'Proyecto no encontrado' });

    const { name, location, responsible, start_date, end_date_est, budget_initial } = req.body;
    await project.update({ name, location, responsible, start_date, end_date_est, budget_initial });
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: 'Error al actualizar proyecto' });
  }
});

// POST /api/projects/:id/budget - Agregar ampliación de presupuesto
router.post('/:id/budget', authenticate, requireAdmin, async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ error: 'Proyecto no encontrado' });

    const { amount, note, date } = req.body;
    if (!amount || !date) return res.status(400).json({ error: 'Monto y fecha son requeridos' });

    const entry = await BudgetHistory.create({ project_id: project.id, amount, note, date });
    res.status(201).json(entry);
  } catch (err) {
    res.status(500).json({ error: 'Error al agregar ampliación' });
  }
});

// DELETE /api/projects/:id - Eliminar proyecto (y sus gastos en cascada)
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ error: 'Proyecto no encontrado' });
    await project.destroy(); // ON DELETE CASCADE borra gastos y budget_history
    res.json({ message: 'Proyecto eliminado' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar proyecto' });
  }
});

// PATCH /api/projects/:id/archive - Archivar proyecto
router.patch('/:id/archive', authenticate, requireAdmin, async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ error: 'Proyecto no encontrado' });

    await project.update({ status: project.status === 'active' ? 'archived' : 'active' });
    res.json({ status: project.status });
  } catch (err) {
    res.status(500).json({ error: 'Error al archivar proyecto' });
  }
});

module.exports = router;
