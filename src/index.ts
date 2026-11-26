import express, { Request, Response } from "express"
import cors, { CorsOptions } from "cors"
import { routes } from "./routes.js"
import { api } from "./api/index.js"
import { ALLOWED_ORIGIN, EXPRESS_PORT, DATABASE_URL, PG_HOST, PG_PORT, PG_DATABASE } from "./dotenv.config.js"
import { pool } from "./api/db/config.js"
import { runSeed } from "./api/db/seed.js"

const app = express()

const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    if (!origin || origin === ALLOWED_ORIGIN || origin.startsWith("http://localhost:")) {
      callback(null, true)
    } else {
      callback(null, true)
    }
  },
  credentials: true
}

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cors(corsOptions))
app.use(api)

app.get(routes.home, (req: Request, res: Response) => {
  res.json({
    name: "Don Bosco Labs API",
    status: "online",
    description: "Servidor de Análisis Clínicos Don Bosco Labs (Buenos Aires, Argentina)",
    documentacion_openapi: `http://localhost:${EXPRESS_PORT}/api/docs`,
    timestamp: new Date().toISOString()
  })
})

// Verificar conectividad con PostgreSQL y ejecutar sembrado automático si las tablas no existen
pool.query("SELECT NOW()", async (err, res) => {
  if (err) {
    console.warn("⚠️ Aviso: No se pudo conectar inmediatamente a PostgreSQL:", err.message)
    console.warn("Asegúrese de que DATABASE_URL o el contenedor de PostgreSQL sea accesible.")
  } else {
    const connSource = DATABASE_URL
      ? "DATABASE_URL (Cadena de conexión externa/directa)"
      : `Host local: ${PG_HOST}:${PG_PORT}/${PG_DATABASE}`
    console.log(`✅ Conexión exitosa a PostgreSQL (${connSource}):`, res.rows[0].now)

    // Auto-sembrado en despliegues (Render / Neon) si la tabla users aún no existe o AUTO_SEED=true
    try {
      const tableCheck = await pool.query("SELECT to_regclass('public.users') AS users_table")
      const shouldSeed =
        !tableCheck.rows[0]?.users_table ||
        process.env.AUTO_SEED === "true" ||
        process.env.auto_seed === "true"

      if (shouldSeed) {
        console.log("ℹ️ Base de datos no inicializada o AUTO_SEED habilitado. Ejecutando sembrado inicial...")
        await runSeed({ closePool: false })
      }
    } catch (checkErr) {
      console.warn("⚠️ Advertencia al verificar tablas iniciales:", checkErr)
    }
  }
})

app.listen(EXPRESS_PORT, () => {
  console.log(`🚀 Servidor Don Bosco Labs escuchando en el puerto ${EXPRESS_PORT}:`)
  console.log(`   http://localhost:${EXPRESS_PORT}`)
  console.log(`📑 Documentación OpenAPI (Swagger UI):`)
  console.log(`   http://localhost:${EXPRESS_PORT}/api/docs`)
})
