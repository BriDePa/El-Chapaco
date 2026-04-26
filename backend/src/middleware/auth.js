const jwt = require('jsonwebtoken');

/**
 * Middleware de autenticación.
 * - Si hay token válido: req.user = { id, username, role: 'admin' }
 * - Si no hay token: req.user = { role: 'viewer' }
 * - Si el token es inválido: 401
 */
const authenticate = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    req.user = { role: 'viewer' };
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
};

/**
 * Middleware que requiere rol admin.
 * Usar después de `authenticate`.
 */
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Acceso denegado. Se requiere autenticación de administrador.' });
  }
  next();
};

module.exports = { authenticate, requireAdmin };
