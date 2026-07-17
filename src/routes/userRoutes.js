const express = require('express');
const userController = require('../controllers/userController');
const authMiddleware = require('../middlewares/authMiddleware');
const { validateUpdateProfile } = require('../middlewares/validationMiddleware');

const router = express.Router();

// Todas las rutas de usuario requieren autenticación
router.use(authMiddleware);

// GET /api/usuarios/perfil
router.get('/perfil', userController.getPerfil);

// PUT /api/usuarios/perfil
router.put('/perfil', validateUpdateProfile, userController.updatePerfil);

module.exports = router;
