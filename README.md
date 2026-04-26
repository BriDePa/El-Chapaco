# 🏗️ El Chapaco — Control de Gastos

Sistema de control de gastos para constructora. Funciona completamente offline en una sola computadora con Windows.

---

## 🚀 Inicio rápido

### Primera vez (solo una vez)
1. Haga doble clic en **`INSTALAR.bat`**
2. Si se le pide reiniciar, reinicie la computadora
3. Continue con el paso siguiente

### Uso diario
1. Haga doble clic en **`INICIAR.bat`**
2. El sistema se abre automáticamente en su navegador
3. Ingrese con su contraseña o entre en modo visualización

---

## 📁 Archivos disponibles

| Archivo | ¿Para qué sirve? |
|---------|-----------------|
| `INSTALAR.bat` | Primera instalación (solo se ejecuta una vez) |
| `INICIAR.bat` | Iniciar el sistema todos los días |
| `DETENER.bat` | Apagar el sistema correctamente |
| `REINICIAR.bat` | Si algo falla, reinicia sin borrar datos |
| `BACKUP.bat` | Exportar una copia de seguridad |
| `RESTAURAR.bat` | Importar una copia de seguridad |

---

## ⚙️ Configuración

El archivo **`.env`** contiene la configuración del sistema. Para cambiar la contraseña del administrador:

1. Abra `.env` con el Bloc de notas
2. Cambie el valor de `ADMIN_PASSWORD=admin123` por su contraseña deseada
3. Ejecute `REINICIAR.bat` para que tome efecto

---

## 🔐 Acceso

- **Administrador:** puede crear, editar y eliminar datos
- **Modo visualización:** solo lectura, no requiere contraseña

URL del sistema: **http://localhost**

---

## 💾 Backups

Los backups se guardan en la carpeta `backups/` con fecha y hora en el nombre.

**Recomendación:** ejecutar `BACKUP.bat` al menos una vez por semana.

---

## 🆘 Solución de problemas

**El sistema no inicia:**
→ Ejecute `REINICIAR.bat`

**"Docker no está corriendo":**
→ Busque Docker Desktop en el menú de inicio y ábralo, luego vuelva a ejecutar `INICIAR.bat`

**Olvidé la contraseña:**
→ Abra `.env`, cambie `ADMIN_PASSWORD`, ejecute `REINICIAR.bat`

---

## 🛠️ Stack técnico

- Frontend: React + Tailwind CSS (Nginx)
- Backend: Node.js + Express
- Base de datos: MySQL 8
- Contenedores: Docker + Docker Compose
