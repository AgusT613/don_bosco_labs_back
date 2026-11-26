import pkg, { PoolConfig } from "pg"
import { DATABASE_URL, PG_DATABASE, PG_HOST, PG_PASSWORD, PG_PORT, PG_USER } from "../../dotenv.config.js"

const { Pool } = pkg

const poolConfig: PoolConfig = DATABASE_URL
  ? {
      connectionString: DATABASE_URL,
      ssl: DATABASE_URL.includes("sslmode=require") || process.env.NODE_ENV === "production"
        ? { rejectUnauthorized: false }
        : false
    }
  : {
      host: PG_HOST,
      port: PG_PORT,
      database: PG_DATABASE,
      user: PG_USER,
      password: PG_PASSWORD
    }

export const pool = new Pool(poolConfig)

pool.on("error", (err) => {
  console.error("Error inesperado en el cliente del Pool de PostgreSQL:", err)
})
