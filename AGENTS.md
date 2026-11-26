# Guía de Agentes Inteligentes — Backend (`don_bosco_labs_back`)

Este documento define la arquitectura, lineamientos técnicos, estándares de código y convenciones operativas para agentes de IA y asistentes autónomos que desarrollen o mantengan esta API.

---

## 1. Misión y Alcance del Proyecto

`don_bosco_labs_back` es el servicio de backend para el Laboratorio Clínico Don Bosco Labs. Gestiona el acceso de usuarios mediante RBAC, asignación y seguimiento de turnos clínicos, almacenamiento de informes analíticos y compatibilidad con el esquema histórico del laboratorio.

- **Idioma de dominio:** Español de Argentina en modelos, documentación de Swagger, mensajes de error y respuestas HTTP.
- **Paradigma de persistencia:** Base de datos relacional PostgreSQL con pool de conexiones asíncrono y soporte híbrido (local / cloud).

---

## 2. Stack Tecnológico

- **Framework:** ExpressJS v4.
- **Lenguaje:** TypeScript (`module: "Node16"`, `moduleResolution: "Node16"`).
- **Driver de Base de Datos:** `pg` (Pool), con soporte automático de SSL si `DATABASE_URL` incluye `sslmode=require` o el entorno es de producción.
- **Documentación de API:** OpenAPI 3.0 generado con `swagger-ui-express`.
- **Seguridad:** JWT (`jsonwebtoken`) para autorización Bearer y `bcryptjs` para hashes de contraseñas.
- **Contenedor:** Dockerfile en Node 18 Alpine ejecutando `node dist/index.js`.

---

## 3. Estructura de Directorios

```
don_bosco_labs_back/
├── db/
│   └── init.sql             # Esquema DDL y datos semilla (fuente única de verdad para DB)
├── src/
│   ├── api/
│   │   ├── controllers/     # Controladores de lógica de negocio y endpoints
│   │   ├── db/
│   │   │   ├── config.ts    # Configuración del Pool pg (soporte PG_* y DATABASE_URL)
│   │   │   ├── seed.ts      # Script ejecutable de sembrado (npm run db:seed)
│   │   │   └── db.sql       # Copia de referencia del script SQL
│   │   ├── models/          # Modelos y consultas SQL a la base de datos
│   │   └── index.ts         # Agrupador de rutas API
│   ├── docs/
│   │   └── openapi.ts       # Definición OpenAPI 3.0 y configuración de Swagger
│   ├── routes.ts            # Enrutador principal de Express
│   ├── dotenv.config.ts     # Carga centralizada de variables de entorno (../.env)
│   ├── types/               # Definiciones e interfaces TypeScript
│   └── index.ts             # Punto de entrada de la aplicación y escucha de puerto
├── docker-compose.yml       # Orquestación local autónoma (API + PostgreSQL)
├── Dockerfile               # Imagen de producción en Node 18 Alpine
└── tsconfig.json            # Configuración de TypeScript
```

---

## 4. Convenciones de Desarrollo para Agentes

### TypeScript y Compilación
- El proyecto compila mediante `npm run build` (`tsc`). El código fuente vive en `src/` y se emite en `dist/`.
- No modificar directamente archivos en `dist/`.
- Verificar siempre que `npm run build` termine sin advertencias ni errores antes de concluir una tarea.
- Debido a `moduleResolution: "Node16"`, las importaciones relativas en TypeScript deben incluir la extensión `.js` (ejemplo: `import { pool } from "./config.js"`).

### Base de Datos y Sembrado
- **Fuente de verdad para el esquema:** [db/init.sql](file:///home/agust613/Desktop/agus/projects/don-bosco-labs-app/don_bosco_labs_back/db/init.sql). Cualquier alteración en tablas o tipos debe reflejarse en este archivo.
- Al agregar migraciones o cambios estructurales, actualizar también el ejecutor programático [src/api/db/seed.ts](file:///home/agust613/Desktop/agus/projects/don-bosco-labs-app/don_bosco_labs_back/src/api/db/seed.ts).
- `poolConfig` en [config.ts](file:///home/agust613/Desktop/agus/projects/don-bosco-labs-app/don_bosco_labs_back/src/api/db/config.ts) prioriza `DATABASE_URL` si está presente, permitiendo el despliegue directo en Neon PostgreSQL.

### Documentación OpenAPI
- Cada vez que se agregue o modifique un endpoint en las rutas o controladores, se debe actualizar la especificación en [src/docs/openapi.ts](file:///home/agust613/Desktop/agus/projects/don-bosco-labs-app/don_bosco_labs_back/src/docs/openapi.ts) para mantener Swagger UI al día.

### Variables de Entorno (`.env`)
- **Regla de oro:** La fuente única de verdad se ubica en la raíz del monorepo (`../.env`).
- `don_bosco_labs_back/dotenv.config.ts` carga el archivo desde la ruta relativa padre.
- Todo nuevo parámetro de configuración debe documentarse en `.env.example`.

### Convención de Commits
- Realizar commits incrementales, atómicos y precisos.
- Mensajes breves bajo el estándar Conventional Commits (ej. `feat(api): add appointment status update endpoint` o `fix(db): adjust ssl pool configuration`).
- **NO** incluir descripciones extensas ni realizar commits mastodónticos.
