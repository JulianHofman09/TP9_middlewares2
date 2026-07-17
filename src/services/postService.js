const pool = require('../config/db');

/**
 * Capa de datos pura para publicaciones.
 * Solo ejecuta SQL; no conoce req/res.
 */
const postService = {
  async findAll() {
    const result = await pool.query(
      `SELECT
         p.id,
         p.usuario_id,
         p.url_imagen,
         p.descripcion,
         p.likes,
         p.fecha_creacion,
         u.nombre_usuario,
         u.foto_perfil
       FROM publicaciones p
       INNER JOIN usuarios u ON u.id = p.usuario_id
       ORDER BY p.fecha_creacion DESC`
    );
    return result.rows;
  },

  async findByUserId(usuarioId) {
    const result = await pool.query(
      `SELECT id, usuario_id, url_imagen, descripcion, likes, fecha_creacion
       FROM publicaciones
       WHERE usuario_id = $1
       ORDER BY fecha_creacion DESC`,
      [usuarioId]
    );
    return result.rows;
  },

  async create({ usuario_id, url_imagen, descripcion }) {
    const result = await pool.query(
      `INSERT INTO publicaciones (usuario_id, url_imagen, descripcion)
       VALUES ($1, $2, COALESCE($3, ''))
       RETURNING id, usuario_id, url_imagen, descripcion, likes, fecha_creacion`,
      [usuario_id, url_imagen, descripcion || null]
    );
    return result.rows[0];
  },
};

module.exports = postService;
