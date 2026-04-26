-- ============================================
-- EL CHAPACO - Schema Inicial
-- ============================================

SET NAMES utf8mb4;
SET time_zone = '-04:00'; -- Bolivia (BOT)

-- Usuarios del sistema
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'viewer') NOT NULL DEFAULT 'viewer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Proyectos / Obras
CREATE TABLE IF NOT EXISTS projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  location VARCHAR(200),
  responsible VARCHAR(100),
  start_date DATE,
  end_date_est DATE,
  budget_initial DECIMAL(15, 2) NOT NULL DEFAULT 0,
  status ENUM('active', 'archived') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Historial de cambios de presupuesto (presupuesto acumulable)
CREATE TABLE IF NOT EXISTS budget_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  note VARCHAR(255),
  date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Categorías de gastos (dinámicas)
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  color VARCHAR(7) NOT NULL DEFAULT '#6B7280',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Gastos
CREATE TABLE IF NOT EXISTS expenses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  category_id INT NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  date DATE NOT NULL,
  description TEXT,
  responsible VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- DATOS INICIALES
-- ============================================

-- Usuario administrador (contraseña: admin123 - se sobreescribe desde env)
-- Hash generado por el backend al iniciar si no existe
INSERT INTO users (username, password_hash, role) VALUES
('admin', '$PLACEHOLDER_REPLACED_BY_BACKEND$', 'admin')
ON DUPLICATE KEY UPDATE username = username;

-- Categorías por defecto para una constructora
INSERT INTO categories (name, color) VALUES
('Materiales de construcción', '#EF4444'),
('Mano de obra',              '#F97316'),
('Maquinaria y equipos',      '#EAB308'),
('Transporte y logística',    '#22C55E'),
('Servicios profesionales',   '#3B82F6'),
('Gastos administrativos',    '#8B5CF6'),
('Herramientas',              '#EC4899'),
('Otros',                     '#6B7280')
ON DUPLICATE KEY UPDATE name = name;

-- Ingresos (agregado en actualización)
CREATE TABLE IF NOT EXISTS incomes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id  INT NOT NULL,
  amount      DECIMAL(15, 2) NOT NULL,
  date        DATE NOT NULL,
  description TEXT,
  source      VARCHAR(150),
  responsible VARCHAR(100),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
