# API REST — Clon de Instagram (fotos de gatos)

Backend en **Node.js + Express + PostgreSQL (Supabase)** con autenticación JWT, middlewares de validación y arquitectura por capas.

---

## Arquitectura por capas

```
Cliente (React)
      │
      ▼
┌─────────────────────────────────────────────────────────┐
│  app.js                                                 │
│  Inicializa Express, CORS, JSON parser y monta rutas    │
└──────────────────────────┬──────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│  /routes                                                │
│  Define verbo HTTP + path y encadena middlewares + ctrl │
│  authRoutes | userRoutes | postRoutes                   │
└──────────────────────────┬──────────────────────────────┘
                           │
              ┌────────────┴────────────┐
              ▼                         ▼
┌─────────────────────────┐  ┌─────────────────────────────┐
│  /middlewares           │  │  /controllers               │
│  authMiddleware (JWT)   │  │  Extrae params de req       │
│  validationMiddleware   │  │  Llama a services           │
│  (corta con 400/401)    │  │  Responde 200/201/4xx/500   │
└─────────────────────────┘  └──────────────┬──────────────┘
                                            │
                                            ▼
                               ┌────────────────────────────┐
                               │  /services                 │
                               │  Solo SQL (queries)        │
                               │  No conoce req ni res      │
                               └──────────────┬─────────────┘
                                              │
                                              ▼
                               ┌────────────────────────────┐
                               │  /config/db.js             │
                               │  Pool de pg + .env         │
                               │  → PostgreSQL / Supabase   │
                               └────────────────────────────┘
```

| Carpeta | Responsabilidad |
|---------|-----------------|
| `config/` | Pool de conexiones a PostgreSQL con variables de entorno |
| `routes/` | Endpoints HTTP; delegan a middlewares y controladores |
| `middlewares/` | JWT y validación de body antes de llegar al controlador |
| `controllers/` | Orquestan la petición, códigos HTTP y manejo de errores |
| `services/` | Consultas SQL puras contra la base de datos |

---

## Modelo de datos (PostgreSQL)

### Tabla `usuarios`

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id` | SERIAL | PK, autoincremental |
| `nombre_usuario` | VARCHAR(50) | UNIQUE, NOT NULL |
| `nombre_completo` | VARCHAR(100) | NOT NULL |
| `email` | VARCHAR(100) | UNIQUE, NOT NULL |
| `password` | VARCHAR(255) | NOT NULL (hash bcrypt) |
| `foto_perfil` | VARCHAR(255) | Opcional (URL por defecto) |
| `biografia` | TEXT | Opcional |

### Tabla `publicaciones` (relación 1:N con usuarios)

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id` | SERIAL | PK, autoincremental |
| `usuario_id` | INT | FK → `usuarios(id)` ON DELETE CASCADE |
| `url_imagen` | VARCHAR(255) | NOT NULL |
| `descripcion` | TEXT | Opcional |
| `likes` | INT | DEFAULT 0 |
| `fecha_creacion` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

Script SQL: [`sql/schema.sql`](sql/schema.sql)

---

## Endpoints

### Públicos

#### `POST /api/auth/register`

Registro de nueva cuenta. La contraseña se hashea con **bcrypt** antes de guardarse.

**Body (JSON):**
```json
{
  "nombre_usuario": "gato_programador",
  "nombre_completo": "Gato Programador",
  "email": "gato@mail.com",
  "password": "secreto123",
  "foto_perfil": "https://cdn2.thecatapi.com/images/MTY3ODIyMQ.jpg",
  "biografia": "Me gustan los commits y las siestas"
}
```
(`foto_perfil` y `biografia` son opcionales)

**Respuesta 201:**
```json
{
  "message": "Usuario registrado correctamente.",
  "usuario": {
    "id": 1,
    "nombre_usuario": "gato_programador",
    "nombre_completo": "Gato Programador",
    "email": "gato@mail.com",
    "foto_perfil": "https://cdn2.thecatapi.com/images/MTY3ODIyMQ.jpg",
    "biografia": "Me gustan los commits y las siestas"
  }
}
```

#### `POST /api/auth/login`

**Body (JSON):**
```json
{
  "email": "gato@mail.com",
  "password": "secreto123"
}
```

**Respuesta 200:**
```json
{
  "message": "Login exitoso.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "usuario": {
    "id": 1,
    "nombre_usuario": "gato_programador",
    "nombre_completo": "Gato Programador",
    "email": "gato@mail.com",
    "foto_perfil": "...",
    "biografia": "..."
  }
}
```

#### `GET /api/publicaciones`

Devuelve el feed global (todas las publicaciones con datos del autor).

**Respuesta 200:**
```json
{
  "publicaciones": [
    {
      "id": 1,
      "usuario_id": 1,
      "url_imagen": "https://cdn2.thecatapi.com/images/abc.jpg",
      "descripcion": "Mi gato codeando",
      "likes": 0,
      "fecha_creacion": "2026-07-17T12:00:00.000Z",
      "nombre_usuario": "gato_programador",
      "foto_perfil": "..."
    }
  ]
}
```

---

### Protegidos (requieren `Authorization: Bearer <token>`)

#### `GET /api/usuarios/perfil`

Perfil del usuario autenticado + sus publicaciones + contador.

**Headers:** `Authorization: Bearer <token>`

**Respuesta 200:**
```json
{
  "usuario": {
    "id": 1,
    "nombre_usuario": "gato_programador",
    "nombre_completo": "Gato Programador",
    "email": "gato@mail.com",
    "foto_perfil": "...",
    "biografia": "...",
    "contadores": { "publicaciones": 3 }
  },
  "publicaciones": [ ... ]
}
```

#### `PUT /api/usuarios/perfil`

Edita biografía, nombre completo y/o foto de perfil.

**Headers:** `Authorization: Bearer <token>`

**Body (JSON)** — al menos un campo:
```json
{
  "nombre_completo": "Nuevo Nombre",
  "biografia": "Nueva bio",
  "foto_perfil": "https://cdn2.thecatapi.com/images/xyz.jpg"
}
```

#### `POST /api/publicaciones`

Crea una publicación asignada automáticamente al `id` del token.

**Headers:** `Authorization: Bearer <token>`

**Body (JSON):**
```json
{
  "url_imagen": "https://cdn2.thecatapi.com/images/abc.jpg",
  "descripcion": "Mi gato codeando"
}
```
(`descripcion` es opcional)

---

## Middleware JWT

Archivo: `src/middlewares/authMiddleware.js`

1. Lee el header `Authorization`.
2. Exige el formato `Bearer <token>`.
3. Verifica la firma con `jwt.verify(token, process.env.JWT_SECRET)`.
4. Si es válido, adjunta el payload en `req.user` y llama a `next()`.
5. Si falta, es inválido o expiró → responde **401 Unauthorized**.

### Payload del token

Al hacer login exitoso se firma un JWT con:

```json
{
  "id": 1,
  "nombre_usuario": "gato_programador",
  "email": "gato@mail.com"
}
```

Más los claims automáticos `iat` (emitido) y `exp` (expiración, por defecto **2 horas** vía `JWT_EXPIRES_IN`).

**No** se incluye la contraseña ni datos sensibles en el token.

---

## Cómo configurar Supabase (lo que tenés que hacer vos)

1. Creá un proyecto en [https://supabase.com](https://supabase.com).
2. Andá a **Project Settings → Database**.
3. Copiá la **Connection string (URI)** o los datos Host / Port / User / Password / Database.
4. En el **SQL Editor** de Supabase, pegá y ejecutá el contenido de `sql/schema.sql`.
5. En la raíz del proyecto, copiá el ejemplo de entorno:

```bash
copy .env.example .env
```

6. Editá `.env` con **tus** credenciales reales:

```env
PORT=3000
JWT_SECRET=una_clave_larga_y_aleatoria
JWT_EXPIRES_IN=2h

# Opción recomendada con Supabase (URI):
DATABASE_URL=postgresql://postgres.[PROJECT-REF]:[TU-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres
```

> En Supabase, la contraseña es la que definiste al crear el proyecto (Database password).  
> Si usás el **pooler** (Transaction mode) el puerto suele ser **6543**.  
> Si usás conexión **directa**, el puerto suele ser **5432**.  
> SSL está habilitado automáticamente cuando hay `DATABASE_URL` o el host contiene `supabase`.

7. Arrancá el servidor:

```bash
npm run dev
```

---

## Instalación y arranque

```bash
npm install
copy .env.example .env   # luego completar credenciales
npm run dev              # nodemon (desarrollo)
# o
npm start                # node src/app.js
```

El servidor queda en `http://localhost:3000`.

---

## Checklist de entrega

- [x] Servidor Express sin errores de arranque
- [x] Base de datos PostgreSQL (Supabase)
- [x] Arquitectura en `/routes`, `/middlewares`, `/controllers`, `/services`, `/config`
- [x] JWT tras login exitoso
- [x] Middleware de autenticación en rutas privadas
- [x] Perfil dinámico según el token
- [x] Variables de entorno + `.env.example`
- [x] `.gitignore` con `node_modules` y `.env`
