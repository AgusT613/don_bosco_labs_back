import dotenv from "dotenv"
import path from "path"

// Intenta cargar primero desde la raíz del proyecto (única fuente de verdad)
dotenv.config({ path: path.resolve(process.cwd(), "../.env") })
dotenv.config()

export const EXPRESS_PORT = process.env.EXPRESS_PORT ? parseInt(process.env.EXPRESS_PORT, 10) : 8080
export const DATABASE_URL = process.env.DATABASE_URL
export const PG_PORT = process.env.PG_PORT ? parseInt(process.env.PG_PORT, 10) : 5432
export const PG_HOST = process.env.PG_HOST || "localhost"
export const PG_DATABASE = process.env.PG_DATABASE || "DonBoscoLabs"
export const PG_USER = process.env.PG_USER || "postgres"
export const PG_PASSWORD = process.env.PG_PASSWORD || "postgres"
export const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "http://localhost:5173"
export const JWT_SECRET = process.env.JWT_SECRET || "super_secreto_don_bosco_labs_2026_jwt_token"
