import express, { Request, Response } from "express"
import cors, { CorsOptions } from "cors"
import { routes } from "./routes.js"
import { api } from "./api/index.js"
import { ALLOWED_ORIGIN, EXPRESS_PORT, DATABASE_URL, PG_HOST, PG_PORT, PG_DATABASE } from "./dotenv.config.js"
import { pool } from "./api/db/config.js"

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

// Verificar conectividad con PostgreSQL al iniciar
pool.query("SELECT NOW()", (err, res) => {
  if (err) {
    console.warn("⚠️ Aviso: No se pudo conectar inmediatamente a PostgreSQL:", err.message)
    console.warn("Asegúrese de que el contenedor de Docker o DATABASE_URL esté disponible.")
  } else {
    const connSource = DATABASE_URL
      ? "DATABASE_URL (Cadena de conexión externa/directa)"
      : `Host local: ${PG_HOST}:${PG_PORT}/${PG_DATABASE}`
    console.log(`✅ Conexión exitosa a PostgreSQL (${connSource}):`, res.rows[0].now)
  }
})

app.listen(EXPRESS_PORT, () => {
  console.log(`🚀 Servidor Don Bosco Labs escuchando en el puerto ${EXPRESS_PORT}:`)
  console.log(`   http://localhost:${EXPRESS_PORT}`)
  console.log(`📑 Documentación OpenAPI (Swagger UI):`)
  console.log(`   http://localhost:${EXPRESS_PORT}/api/docs`)
})
