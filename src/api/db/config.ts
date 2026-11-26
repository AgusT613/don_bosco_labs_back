import pkg from "pg"
import { PG_DATABASE, PG_HOST, PG_PASSWORD, PG_PORT, PG_USER } from "../../dotenv.config.js"

const { Pool } = pkg

export const pool = new Pool({
  host: PG_HOST,
  port: PG_PORT,
  database: PG_DATABASE,
  user: PG_USER,
  password: PG_PASSWORD,
})

pool.on("error", (err) => {
  console.error("Error inesperado en el cliente del Pool de PostgreSQL:", err)
})
