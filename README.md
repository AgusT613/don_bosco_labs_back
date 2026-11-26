# Don Bosco Labs — Backend API

Servicio API REST y capa de persistencia para el sistema de análisis clínicos **Don Bosco Labs**, desarrollado con ExpressJS, TypeScript y PostgreSQL.

---

## 🚀 Tecnologías Principales

- **Framework:** [ExpressJS](https://expressjs.com/)
- **Lenguaje:** [TypeScript](https://www.typescriptlang.org/) (Node16 module resolution, transpilación limpia a `dist/`)
- **Base de Datos:** [PostgreSQL 15](https://www.postgresql.org/) (vía Docker local o Neon cloud serverless)
- **Cliente DB:** `pg` (Pool de conexiones optimizado con soporte SSL)
- **Documentación Interactiva:** [OpenAPI 3.0 + Swagger UI](https://swagger.io/) (`swagger-ui-express`)
- **Seguridad:** [JSON Web Tokens (JWT)](https://jwt.io/) para autenticación RBAC y [bcryptjs](https://www.npmjs.com/package/bcryptjs) para hashing de contraseñas
- **Contenedorización:** Dockerfile basado en Node 18 Alpine y docker-compose autónomo

---

## 📋 Características Principales

1. **Control de Acceso Basado en Roles (RBAC):**
   - Endpoints con middleware de verificación de token y roles (`admin`, `professional`, `patient`).
2. **Esquema Relacional Clínico:**
   - `users`: Usuarios del sistema con obra social/prepaga y número de afiliado.
   - `appointments`: Gestión integral de turnos con estado (`pendiente`, `confirmado`, `en_espera`, `completado`, `cancelado`), fecha, hora, tipo de estudio y horas de ayuno requeridas.
   - `lab_results`: Registro y validación de protocolos analíticos con resultados estructurados en formato `JSONB`.
   - `staff`: Tabla de compatibilidad para el personal del laboratorio.
3. **Consola Interactiva OpenAPI / Swagger:**
   - Swagger UI disponible en `/api/docs`.
   - Especificación JSON en `/api/docs.json`.
4. **Sembrado y Migraciones Autónomas:**
   - Script SQL en `db/init.sql`.
   - Comando programático `npm run db:seed` para inicializar y poblar tanto entornos locales como bases de datos en la nube (Neon).

---

## 🛠️ Instalación y Desarrollo Local

### Prerrequisitos
- Node.js >= 18
- PostgreSQL 15 (o Docker instalado)

### Pasos

1. Clonar el repositorio y posicionarse en la carpeta:
   ```bash
   cd don_bosco_labs_back
   ```

2. Instalar dependencias:
   ```bash
   npm install
   ```

3. Variables de entorno:
   El proyecto utiliza una fuente única de verdad para las variables de entorno en la raíz del monorepo (`../.env`):
   ```bash
   cp ../.env.example ../.env
   ```
   Variables requeridas para el backend:
   ```env
   EXPRESS_PORT=8080
   NODE_ENV=development
   ALLOWED_ORIGIN=http://localhost:5173
   JWT_SECRET=super_secreto_don_bosco_labs_2026_jwt_token

   # Conexión local a PostgreSQL
   PG_HOST=localhost
   PG_PORT=5432
   PG_DATABASE=DonBoscoLabs
   PG_USER=postgres
   PG_PASSWORD=postgres

   # Opcional: Cadena de conexión para base de datos remota (ej. Neon PostgreSQL)
   DATABASE_URL=postgresql://user:password@ep-sample.neon.tech/DonBoscoLabs?sslmode=require
   ```

4. Sembrar la base de datos:
   ```bash
   npm run db:seed
   ```

5. Iniciar en modo desarrollo:
   ```bash
   npm run dev
   ```
   La API responderá en `http://localhost:8080`.

---

## 📖 Documentación de la API (Swagger UI)

Una vez iniciado el servidor, accede a:
- **Swagger UI:** [http://localhost:8080/api/docs](http://localhost:8080/api/docs)
- **Especificación OpenAPI (JSON):** [http://localhost:8080/api/docs.json](http://localhost:8080/api/docs.json)

---

## 📦 Scripts Disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Inicia el servidor con nodemon y recarga automática. |
| `npm run build` | Compila TypeScript a JavaScript en el directorio `dist/`. |
| `npm run build:watch` | Modo de compilación continua de TypeScript. |
| `npm run db:seed` | Ejecuta el sembrado de tablas y datos iniciales en PostgreSQL. |

---

## 🐳 Docker y Docker Compose

### Levantar API + PostgreSQL en entorno aislado
```bash
docker compose up -d --build
```
Esto inicializa:
- Contenedor PostgreSQL (`don_bosco_labs_backend_db`) con persistencia en volumen y ejecución automática del script `db/init.sql`.
- Contenedor Express API (`don_bosco_labs_api`) en el puerto 8080 enlazado a la base de datos interna.

---

## 🌐 Despliegue en Producción Externa

- **Servicio de Base de Datos:** [Neon PostgreSQL](https://neon.tech/) serverless.
- **Servicio de Backend:** Plataforma PaaS (Render, Railway, Fly.io) configurada con:
  - Build command: `npm install && npm run build`
  - Start command: `node dist/index.js`
  - Variable de entorno: `DATABASE_URL` provista por Neon.
  - Ejecutar sembrado inicial con: `npm run db:seed`.
