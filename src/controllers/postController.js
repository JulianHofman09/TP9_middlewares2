const postService = require('../services/postService');

/**
 * Controlador de publicaciones: feed y creación.
 */
const postController = {
  async getAll(req, res) {
    try {
      const publicaciones = await postService.findAll();
      return res.status(200).json({ publicaciones });
    } catch (err) {
      console.error('Error en getAll publicaciones:', err.message);
      return res.status(500).json({ error: 'Error interno del servidor.' });
    }
  },

  async create(req, res) {
    try {
      const usuarioId = req.user.id;
      const { url_imagen, descripcion } = req.body;

      const publicacion = await postService.create({
        usuario_id: usuarioId,
        url_imagen: url_imagen.trim(),
        descripcion: descripcion || '',
      });

      return res.status(201).json({
        message: 'Publicación creada correctamente.',
        publicacion,
      });
    } catch (err) {
      console.error('Error en create publicación:', err.message);
      return res.status(500).json({ error: 'Error interno del servidor.' });
    }
  },
};

module.exports = postController;
