require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');

const sequelize = require('./config/database');
const { User } = require('./models');

const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const expenseRoutes = require('./routes/expenses');
const categoryRoutes = require('./routes/categories');
const reportRoutes = require('./routes/reports');
const incomeRoutes = require('./routes/incomes');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middlewares ──────────────────────────────────────────
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Health check (usado por .bat para saber si el sistema está listo) ──
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Rutas ────────────────────────────────────────────────
app.use('/api/auth',       authRoutes);
app.use('/api/projects',   projectRoutes);
app.use('/api/expenses',   expenseRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/reports',    reportRoutes);
app.use('/api/incomes',    incomeRoutes);

// ── 404 handler ──────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// ── Error handler ─────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// ── Inicialización ────────────────────────────────────────
async function init() {
  let retries = 10;
  while (retries > 0) {
    try {
      await sequelize.authenticate();
      console.log('✅ Conexión a MySQL exitosa');
      break;
    } catch (err) {
      retries--;
      console.log(`⏳ Esperando MySQL... (${retries} intentos restantes)`);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }

  if (retries === 0) {
    console.error('❌ No se pudo conectar a MySQL. Abortando.');
    process.exit(1);
  }

  // Sincronizar modelos sin destruir tablas existentes
  await sequelize.sync({ alter: false });
  console.log('✅ Modelos sincronizados');

  // Crear / actualizar contraseña del admin desde variable de entorno
  await ensureAdminUser();

  app.listen(PORT, () => {
    console.log(`🚀 Backend corriendo en http://localhost:${PORT}`);
  });
}

async function ensureAdminUser() {
  try {
    const plainPassword = process.env.ADMIN_PASSWORD || 'admin123';
    const hash = await bcrypt.hash(plainPassword, 12);

    const [user, created] = await User.findOrCreate({
      where: { username: 'admin' },
      defaults: { password_hash: hash, role: 'admin' },
    });

    if (!created) {
      // Si ya existe, actualizar el hash con la contraseña del env actual
      await user.update({ password_hash: hash });
    }

    console.log(`✅ Usuario admin ${created ? 'creado' : 'actualizado'}`);
  } catch (err) {
    console.error('Error al crear admin:', err);
  }
}

init();
