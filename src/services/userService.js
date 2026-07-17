const pool = require('../config/db');

/**
 * Capa de datos pura para usuarios.
 * Solo ejecuta SQL; no conoce req/res.
 */
const userService = {
  async findByEmail(email) {
    const result = await pool.query(
      'SELECT * FROM usuarios WHERE email = $1',
      [email]
    );
    return result.rows[0] || null;
  },

  async findByUsername(nombreUsuario) {
    const result = await pool.query(
      'SELECT * FROM usuarios WHERE nombre_usuario = $1',
      [nombreUsuario]
    );
    return result.rows[0] || null;
  },

  async findByEmailOrUsername(email, nombreUsuario) {
    const result = await pool.query(
      'SELECT * FROM usuarios WHERE email = $1 OR nombre_usuario = $2',
      [email, nombreUsuario]
    );
    return result.rows[0] || null;
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT id, nombre_usuario, nombre_completo, email, foto_perfil, biografia
       FROM usuarios WHERE id = $1`,
      [id]
    );
    return result.rows[0] || null;
  },

  async create({ nombre_usuario, nombre_completo, email, password, foto_perfil, biografia }) {
    const result = await pool.query(
      `INSERT INTO usuarios (nombre_usuario, nombre_completo, email, password, foto_perfil, biografia)
       VALUES ($1, $2, $3, $4, COALESCE($5, 'https://cdn2.thecatapi.com/images/MTY3ODIyMQ.jpg'), COALESCE($6, ''))
       RETURNING id, nombre_usuario, nombre_completo, email, foto_perfil, biografia`,
      [nombre_usuario, nombre_completo, email, password, foto_perfil || null, biografia || null]
    );
    return result.rows[0];
  },

  async updateProfile(id, { nombre_completo, biografia, foto_perfil }) {
    const result = await pool.query(
      `UPDATE usuarios
       SET nombre_completo = COALESCE($1, nombre_completo),
           biografia       = COALESCE($2, biografia),
           foto_perfil     = COALESCE($3, foto_perfil)
       WHERE id = $4
       RETURNING id, nombre_usuario, nombre_completo, email, foto_perfil, biografia`,
      [nombre_completo ?? null, biografia ?? null, foto_perfil ?? null, id]
    );
    return result.rows[0] || null;
  },

  async countPostsByUser(usuarioId) {
    const result = await pool.query(
      'SELECT COUNT(*)::INT AS total FROM publicaciones WHERE usuario_id = $1',
      [usuarioId]
    );
    return result.rows[0].total;
  },
};

module.exports = userService;
