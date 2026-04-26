const express = require('express');
const { Income, Project } = require('../models');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/incomes
router.get('/', authenticate, async (req, res) => {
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
    const incomes = await Income.findAll({
      where,
      include: [{ model: Project, as: 'project', attributes: ['id', 'name'] }],
      order: [['date', 'DESC']],
    });
    res.json(incomes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener ingresos' });
  }
});

// POST /api/incomes
router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { project_id, amount, date, description, source, responsible } = req.body;
    if (!project_id || !amount || !date)
      return res.status(400).json({ error: 'Proyecto, monto y fecha son requeridos' });

    const income = await Income.create({ project_id, amount, date, description, source, responsible });
    const full = await Income.findByPk(income.id, {
      include: [{ model: Project, as: 'project', attributes: ['id', 'name'] }],
    });
    res.status(201).json(full);
  } catch (err) {
    res.status(500).json({ error: 'Error al registrar ingreso' });
  }
});

// PUT /api/incomes/:id
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const income = await Income.findByPk(req.params.id);
    if (!income) return res.status(404).json({ error: 'Ingreso no encontrado' });

    const { project_id, amount, date, description, source, responsible } = req.body;
    await income.update({ project_id, amount, date, description, source, responsible });

    const full = await Income.findByPk(income.id, {
      include: [{ model: Project, as: 'project', attributes: ['id', 'name'] }],
    });
    res.json(full);
  } catch (err) {
    res.status(500).json({ error: 'Error al actualizar ingreso' });
  }
});

// DELETE /api/incomes/:id
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const income = await Income.findByPk(req.params.id);
    if (!income) return res.status(404).json({ error: 'Ingreso no encontrado' });
    await income.destroy();
    res.json({ message: 'Ingreso eliminado' });
  } catch (err) {
    res.status(500).json({ error: 'Error al eliminar ingreso' });
  }
});

module.exports = router;
