-- ============================================
-- Schema: Clon Instagram (fotos de gatos)
-- Ejecutar en Supabase: SQL Editor > New query
-- ============================================

-- Tabla: usuarios
CREATE TABLE IF NOT EXISTS usuarios (
  id              SERIAL PRIMARY KEY,
  nombre_usuario  VARCHAR(50)  NOT NULL UNIQUE,
  nombre_completo VARCHAR(100) NOT NULL,
  email           VARCHAR(100) NOT NULL UNIQUE,
  password        VARCHAR(255) NOT NULL,
  foto_perfil     VARCHAR(255) DEFAULT 'https://cdn2.thecatapi.com/images/MTY3ODIyMQ.jpg',
  biografia       TEXT DEFAULT ''
);

-- Tabla: publicaciones (One-to-Many con usuarios)
CREATE TABLE IF NOT EXISTS publicaciones (
  id              SERIAL PRIMARY KEY,
  usuario_id      INT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  url_imagen      VARCHAR(255) NOT NULL,
  descripcion     TEXT DEFAULT '',
  likes           INT DEFAULT 0,
  fecha_creacion  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices útiles
CREATE INDEX IF NOT EXISTS idx_publicaciones_usuario_id ON publicaciones(usuario_id);
CREATE INDEX IF NOT EXISTS idx_publicaciones_fecha ON publicaciones(fecha_creacion DESC);
