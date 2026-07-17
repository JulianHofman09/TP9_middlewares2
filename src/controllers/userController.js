const userService = require('../services/userService');
const postService = require('../services/postService');

/**
 * Controlador de usuarios: perfil y edición.
 */
const userController = {
  async getPerfil(req, res) {
    try {
      const usuarioId = req.user.id;

      const usuario = await userService.findById(usuarioId);

      if (!usuario) {
        return res.status(404).json({ error: 'Usuario no encontrado.' });
      }

      const publicaciones = await postService.findByUserId(usuarioId);
      const totalPublicaciones = await userService.countPostsByUser(usuarioId);

      return res.status(200).json({
        usuario: {
          ...usuario,
          contadores: {
            publicaciones: totalPublicaciones,
          },
        },
        publicaciones,
      });
    } catch (err) {
      console.error('Error en getPerfil:', err.message);
      return res.status(500).json({ error: 'Error interno del servidor.' });
    }
  },

  async updatePerfil(req, res) {
    try {
      const usuarioId = req.user.id;
      const { nombre_completo, biografia, foto_perfil } = req.body;

      const actualizado = await userService.updateProfile(usuarioId, {
        nombre_completo:
          nombre_completo !== undefined ? nombre_completo.trim() : undefined,
        biografia: biografia !== undefined ? biografia : undefined,
        foto_perfil: foto_perfil !== undefined ? foto_perfil : undefined,
      });

      if (!actualizado) {
        return res.status(404).json({ error: 'Usuario no encontrado.' });
      }

      return res.status(200).json({
        message: 'Perfil actualizado correctamente.',
        usuario: actualizado,
      });
    } catch (err) {
      console.error('Error en updatePerfil:', err.message);
      return res.status(500).json({ error: 'Error interno del servidor.' });
    }
  },
};

module.exports = userController;
