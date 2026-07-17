const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userService = require('../services/userService');

/**
 * Controlador de autenticación: registro y login.
 */
const authController = {
  async register(req, res) {
    try {
      const {
        nombre_usuario,
        nombre_completo,
        email,
        password,
        foto_perfil,
        biografia,
      } = req.body;

      const existente = await userService.findByEmailOrUsername(
        email.trim().toLowerCase(),
        nombre_usuario.trim()
      );

      if (existente) {
        const campo =
          existente.email === email.trim().toLowerCase() ? 'email' : 'nombre_usuario';
        return res.status(400).json({
          error: `Ya existe una cuenta con ese ${campo}.`,
        });
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const usuario = await userService.create({
        nombre_usuario: nombre_usuario.trim(),
        nombre_completo: nombre_completo.trim(),
        email: email.trim().toLowerCase(),
        password: passwordHash,
        foto_perfil: foto_perfil || null,
        biografia: biografia || null,
      });

      return res.status(201).json({
        message: 'Usuario registrado correctamente.',
        usuario,
      });
    } catch (err) {
      console.error('Error en register:', err.message);
      return res.status(500).json({ error: 'Error interno del servidor.' });
    }
  },

  async login(req, res) {
    try {
      const { email, password } = req.body;

      const usuario = await userService.findByEmail(email.trim().toLowerCase());

      if (!usuario) {
        return res.status(401).json({ error: 'Credenciales inválidas.' });
      }

      const passwordOk = await bcrypt.compare(password, usuario.password);

      if (!passwordOk) {
        return res.status(401).json({ error: 'Credenciales inválidas.' });
      }

      const payload = {
        id: usuario.id,
        nombre_usuario: usuario.nombre_usuario,
        email: usuario.email,
      };

      const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '2h',
      });

      return res.status(200).json({
        message: 'Login exitoso.',
        token,
        usuario: {
          id: usuario.id,
          nombre_usuario: usuario.nombre_usuario,
          nombre_completo: usuario.nombre_completo,
          email: usuario.email,
          foto_perfil: usuario.foto_perfil,
          biografia: usuario.biografia,
        },
      });
    } catch (err) {
      console.error('Error en login:', err.message);
      return res.status(500).json({ error: 'Error interno del servidor.' });
    }
  },
};

module.exports = authController;
