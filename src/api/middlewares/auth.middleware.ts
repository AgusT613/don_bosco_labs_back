import { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import { JWT_SECRET } from "../../dotenv.config.js"
import { AuthTokenPayload, UserRole } from "../../types/index.js"

export interface AuthenticatedRequest extends Request {
  user?: AuthTokenPayload
}

export const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers["authorization"]
  const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null

  if (!token) {
    return res.status(401).json({ message: "Acceso no autorizado: Token requerido" })
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as unknown as AuthTokenPayload
    req.user = decoded
    next()
  } catch (error) {
    return res.status(403).json({ message: "Token inválido o expirado" })
  }
}

export const requireRole = (...allowedRoles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "No autenticado" })
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Acceso denegado: El rol '${req.user.role}' no tiene permisos para esta acción`
      })
    }

    next()
  }
}
