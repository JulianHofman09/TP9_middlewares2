require('dotenv').config();

const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const postRoutes = require('./routes/postRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globales
app.use(cors());
app.use(express.json());

// Ruta de salud
app.get('/', (req, res) => {
  res.json({
    message: 'API REST - Clon Instagram (fotos de gatos)',
    status: 'ok',
    endpoints: {
      publicos: [
        'POST /api/auth/register',
        'POST /api/auth/login',
        'GET /api/publicaciones',
      ],
      protegidos: [
        'GET /api/usuarios/perfil',
        'PUT /api/usuarios/perfil',
        'POST /api/publicaciones',
      ],
    },
  });
});

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', userRoutes);
app.use('/api/publicaciones', postRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada.' });
});

// Error handler genérico
app.use((err, req, res, next) => {
  console.error('Error no controlado:', err.message);
  res.status(500).json({ error: 'Error interno del servidor.' });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

module.exports = app;
