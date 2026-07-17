/**
 * Middlewares de validación de datos de entrada.
 * Cortan la petición con 400 si faltan campos o el formato es incorrecto.
 */

function validateRegister(req, res, next) {
  const { nombre_usuario, nombre_completo, email, password } = req.body;

  if (!nombre_usuario || !nombre_completo || !email || !password) {
    return res.status(400).json({
      error: 'Campos obligatorios: nombre_usuario, nombre_completo, email, password.',
    });
  }

  if (typeof nombre_usuario !== 'string' || nombre_usuario.trim().length < 3) {
    return res.status(400).json({
      error: 'nombre_usuario debe tener al menos 3 caracteres.',
    });
  }

  if (nombre_usuario.trim().length > 50) {
    return res.status(400).json({
      error: 'nombre_usuario no puede superar 50 caracteres.',
    });
  }

  if (typeof nombre_completo !== 'string' || nombre_completo.trim().length < 2) {
    return res.status(400).json({
      error: 'nombre_completo debe tener al menos 2 caracteres.',
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'El email no tiene un formato válido.' });
  }

  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({
      error: 'La contraseña debe tener al menos 6 caracteres.',
    });
  }

  next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      error: 'Campos obligatorios: email, password.',
    });
  }

  next();
}

function validateCreatePost(req, res, next) {
  const { url_imagen } = req.body;

  if (!url_imagen || typeof url_imagen !== 'string' || !url_imagen.trim()) {
    return res.status(400).json({
      error: 'Campo obligatorio: url_imagen (URL de la foto del gato).',
    });
  }

  try {
    // eslint-disable-next-line no-new
    new URL(url_imagen);
  } catch {
    return res.status(400).json({
      error: 'url_imagen debe ser una URL válida.',
    });
  }

  next();
}

function validateUpdateProfile(req, res, next) {
  const { nombre_completo, biografia, foto_perfil } = req.body;

  if (
    nombre_completo === undefined &&
    biografia === undefined &&
    foto_perfil === undefined
  ) {
    return res.status(400).json({
      error: 'Debés enviar al menos uno de: nombre_completo, biografia, foto_perfil.',
    });
  }

  if (nombre_completo !== undefined) {
    if (typeof nombre_completo !== 'string' || nombre_completo.trim().length < 2) {
      return res.status(400).json({
        error: 'nombre_completo debe tener al menos 2 caracteres.',
      });
    }
  }

  if (foto_perfil !== undefined && foto_perfil !== null && foto_perfil !== '') {
    try {
      // eslint-disable-next-line no-new
      new URL(foto_perfil);
    } catch {
      return res.status(400).json({
        error: 'foto_perfil debe ser una URL válida.',
      });
    }
  }

  next();
}

module.exports = {
  validateRegister,
  validateLogin,
  validateCreatePost,
  validateUpdateProfile,
};
