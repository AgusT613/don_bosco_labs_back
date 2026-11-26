import fs from "fs"
import path from "path"
import { pool } from "./config.js"

export const runSeed = async () => {
  try {
    console.log("Iniciando sembrado de base de datos para Don Bosco Labs...")

    // Buscar init.sql tanto en desarrollo local, Docker o entorno desplegado
    const possiblePaths = [
      path.resolve(__dirname, "../../db/init.sql"),
      path.resolve(__dirname, "../../../db/init.sql"),
      path.resolve(process.cwd(), "db", "init.sql"),
      path.resolve(process.cwd(), "don_bosco_labs_back", "db", "init.sql")
    ]

    const sqlPath = possiblePaths.find((p) => fs.existsSync(p))
    if (!sqlPath) {
      throw new Error("No se encontró el archivo init.sql en ninguna de las rutas esperadas.")
    }

    console.log(`Leyendo script SQL desde: ${sqlPath}`)
    const sql = fs.readFileSync(sqlPath, "utf-8")

    await pool.query(sql)
    console.log("Sembrado de base de datos completado exitosamente.")
  } catch (error) {
    console.error("Error al sembrar la base de datos:", error)
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

if (process.argv[1]?.includes("seed")) {
  runSeed()
}
