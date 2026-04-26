const express = require('express');
const { Category } = require('../models');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const categories = await Category.findAll({ where: { is_active: 1 }, order: [['name', 'ASC']] });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener categorías' });
  }
});

router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, color } = req.body;
    if (!name) return res.status(400).json({ error: 'Nombre requerido' });
    const cat = await Category.create({ name, color: color || '#6B7280' });
    res.status(201).json(cat);
  } catch (err) {
    res.status(500).json({ error: 'Error al crear categoría' });
  }
});

router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const cat = await Category.findByPk(req.params.id);
    if (!cat) return res.status(404).json({ error: 'Categoría no encontrada' });
    await cat.update(req.body);
    res.json(cat);
  } catch (err) {
    res.status(500).json({ error: 'Error al actualizar categoría' });
  }
});

router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const cat = await Category.findByPk(req.params.id);
    if (!cat) return res.status(404).json({ error: 'Categoría no encontrada' });
    await cat.update({ is_active: 0 });
    res.json({ message: 'Categoría desactivada' });
  } catch (err) {
    res.status(500).json({ error: 'Error al eliminar categoría' });
  }
});

module.exports = router;
