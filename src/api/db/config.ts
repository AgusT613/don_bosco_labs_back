import pkg, { PoolConfig } from "pg"
import { DATABASE_URL, PG_DATABASE, PG_HOST, PG_PASSWORD, PG_PORT, PG_USER, NODE_ENV } from "../../dotenv.config.js"

const { Pool } = pkg

const cleanDatabaseUrl = DATABASE_URL?.trim()

// En Render, Neon u otros proveedores cloud, cualquier conexión externa requiere SSL con rejectUnauthorized: false
const isProduction = NODE_ENV === "production"
const isRemoteUrl = Boolean(
  cleanDatabaseUrl &&
    !cleanDatabaseUrl.includes("localhost") &&
    !cleanDatabaseUrl.includes("127.0.0.1")
)

const poolConfig: PoolConfig = cleanDatabaseUrl
  ? {
      connectionString: cleanDatabaseUrl,
      ssl:
        isRemoteUrl || isProduction || cleanDatabaseUrl.includes("sslmode=require")
          ? { rejectUnauthorized: false }
          : false,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000
    }
  : {
      host: PG_HOST,
      port: PG_PORT,
      database: PG_DATABASE,
      user: PG_USER,
      password: PG_PASSWORD,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000
    }

export const pool = new Pool(poolConfig)

pool.on("error", (err) => {
  console.error("Error inesperado en el cliente del Pool de PostgreSQL:", err)
})
