import { Request, Response } from "express"
import { pool } from "../db/config.js"

export const getUsers = async (req: Request, res: Response) => {
  const { role } = req.query
  try {
    let queryText = "SELECT id, name, surname, email, dni, phone, address, role, health_insurance, affiliate_number, created_at FROM users"
    const values: any[] = []

    if (role) {
      queryText += " WHERE role = $1"
      values.push(role)
    }
    queryText += " ORDER BY id DESC"

    const response = await pool.query(queryText, values)
    return res.json(response.rows)
  } catch (error: any) {
    console.error("Error al obtener usuarios:", error)
    return res.status(500).json({ message: "Error al consultar usuarios", error: error.message })
  }
}

export const getUserById = async (req: Request, res: Response) => {
  const { id } = req.params
  try {
    const response = await pool.query(
      "SELECT id, name, surname, email, dni, phone, address, role, health_insurance, affiliate_number, created_at FROM users WHERE id = $1",
      [id]
    )
    if (response.rows.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" })
    }
    return res.json(response.rows[0])
  } catch (error: any) {
    return res.status(500).json({ message: "Error al obtener usuario", error: error.message })
  }
}

export const createUser = async (req: Request, res: Response) => {
  const { name, surname, email, password, dni, phone, address, role, health_insurance, affiliate_number } = req.body

  if (!name || !surname || !email || !password || !dni || !role) {
    return res.status(400).json({ message: "Faltan campos obligatorios (nombre, apellido, email, contraseña, dni, rol)" })
  }

  try {
    const query = {
      text: `INSERT INTO users (name, surname, email, password, dni, phone, address, role, health_insurance, affiliate_number)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
             RETURNING id, name, surname, email, dni, phone, address, role, health_insurance, affiliate_number, created_at`,
      values: [name, surname, email.toLowerCase().trim(), password, dni, phone || null, address || null, role, health_insurance || null, affiliate_number || null]
    }
    const response = await pool.query(query)
    return res.status(201).json({ message: "Usuario creado exitosamente", data: response.rows[0] })
  } catch (error: any) {
    console.error("Error al crear usuario:", error)
    return res.status(500).json({ message: "Error al registrar usuario", error: error.message })
  }
}

export const deleteUser = async (req: Request, res: Response) => {
  const { id } = req.params
  try {
    const response = await pool.query("DELETE FROM users WHERE id = $1 RETURNING id", [id])
    if (response.rows.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" })
    }
    return res.json({ message: `Usuario #${id} eliminado con éxito` })
  } catch (error: any) {
    return res.status(500).json({ message: "Error al eliminar usuario", error: error.message })
  }
}
