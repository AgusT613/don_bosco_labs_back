import { Request, Response } from "express"
import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"
import { pool } from "../db/config.js"
import { JWT_SECRET } from "../../dotenv.config.js"
import { AuthTokenPayload } from "../../types/index.js"
import { AuthenticatedRequest } from "../middlewares/auth.middleware.js"

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: "Debe ingresar email y contraseña" })
  }

  try {
    const query = {
      text: "SELECT * FROM users WHERE email = $1",
      values: [email.toLowerCase().trim()]
    }
    const result = await pool.query(query)

    if (result.rows.length === 0) {
      return res.status(401).json({ message: "Credenciales inválidas" })
    }

    const user = result.rows[0]

    // Comprobación de contraseña: soporta bcrypt o texto plano para entorno de desarrollo y semillas
    let validPassword = false
    if (user.password.startsWith("$2a$") || user.password.startsWith("$2b$")) {
      validPassword = await bcrypt.compare(password, user.password)
    } else {
      validPassword = (user.password === password)
    }

    if (!validPassword) {
      return res.status(401).json({ message: "Credenciales inválidas" })
    }

    const payload: AuthTokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      surname: user.surname
    }

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "8h" })

    const { password: _, ...userWithoutPassword } = user

    return res.json({
      message: "Sesión iniciada correctamente",
      token,
      user: userWithoutPassword
    })
  } catch (error: any) {
    console.error("Error en login:", error)
    return res.status(500).json({ message: "Error interno del servidor", error: error.message })
  }
}

export const getMe = async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: "No autenticado" })
  }

  try {
    const query = {
      text: "SELECT id, name, surname, email, dni, phone, address, role, health_insurance, affiliate_number, created_at FROM users WHERE id = $1",
      values: [req.user.id]
    }
    const result = await pool.query(query)

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" })
    }

    return res.json(result.rows[0])
  } catch (error: any) {
    console.error("Error en getMe:", error)
    return res.status(500).json({ message: "Error al recuperar perfil de usuario" })
  }
}
