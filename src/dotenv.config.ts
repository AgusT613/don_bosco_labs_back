import dotenv from "dotenv"
import path from "path"

// Intenta cargar primero desde la raíz del proyecto (única fuente de verdad)
dotenv.config({ path: path.resolve(process.cwd(), "../.env") })
dotenv.config()

// Soporte robusto insensible a mayúsculas/minúsculas para Render y otros proveedores cloud
function getEnv(key: string, fallback: string): string
function getEnv(key: string, fallback?: string): string | undefined
function getEnv(key: string, fallback?: string): string | undefined {
  return (
    process.env[key] ||
    process.env[key.toUpperCase()] ||
    process.env[key.toLowerCase()] ||
    fallback
  )
}

export const EXPRESS_PORT = getEnv("EXPRESS_PORT") ? parseInt(getEnv("EXPRESS_PORT")!, 10) : 8080
export const DATABASE_URL = getEnv("DATABASE_URL")
export const PG_PORT = getEnv("PG_PORT") ? parseInt(getEnv("PG_PORT")!, 10) : 5432
export const PG_HOST = getEnv("PG_HOST", "localhost")
export const PG_DATABASE = getEnv("PG_DATABASE", "DonBoscoLabs")
export const PG_USER = getEnv("PG_USER", "postgres")
export const PG_PASSWORD = getEnv("PG_PASSWORD", "postgres")
export const ALLOWED_ORIGIN = getEnv("ALLOWED_ORIGIN", "http://localhost:5173")
export const JWT_SECRET = getEnv("JWT_SECRET", "super_secreto_don_bosco_labs_2026_jwt_token")
export const NODE_ENV = getEnv("NODE_ENV", "development")
