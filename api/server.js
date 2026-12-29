const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Configurar variables de entorno
dotenv.config();

// Importar rutas
const authRoutes = require('./src/routes/auth.routes');
const psicologosRoutes = require('./src/routes/psicologos.routes');
const parcerasRoutes = require('./src/routes/parceras.routes');
const caracterizacionRoutes = require('./src/routes/caracterizacion.routes');
const seguimientosRoutes = require('./src/routes/seguimientos.routes');
const oportunidadesRoutes = require('./src/routes/oportunidades.routes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rutas de API
app.use('/api/auth', authRoutes);
app.use('/api/psicologos', psicologosRoutes);
app.use('/api/parceras', parcerasRoutes);
app.use('/api/caracterizacion', caracterizacionRoutes);
app.use('/api/seguimientos', seguimientosRoutes);
app.use('/api/oportunidades', oportunidadesRoutes);

// Ruta de prueba
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'API PARCERAS funcionando' });
});

// Manejo de errores 404
app.use((req, res, next) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📁 Uploads disponibles en http://localhost:${PORT}/uploads`);
});