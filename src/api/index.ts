import { Request, Response, Router } from "express"
import swaggerUi from "swagger-ui-express"
import { routes } from "../routes.js"
import { openApiSpec } from "../docs/openapi.js"
import { login, getMe } from "./controllers/auth.controller.js"
import { authenticateToken, requireRole } from "./middlewares/auth.middleware.js"
import { getUsers, getUserById, createUser, deleteUser } from "./controllers/users.controller.js"
import { getAppointments, createAppointment, updateAppointmentStatus } from "./controllers/appointments.controller.js"
import { getLabResults, createLabResult, updateLabResult } from "./controllers/lab-results.controller.js"
import { getStaff, postStaff, putStaff, deleteStaff, getStaffById } from "./controllers/staff.controller.js"
import { pool } from "./db/config.js"

export const api = Router()

// Documentación interactiva OpenAPI (Swagger UI)
api.use(routes.api.docs, swaggerUi.serve, swaggerUi.setup(openApiSpec))
api.get(routes.docsJson, (req: Request, res: Response) => {
  res.json(openApiSpec)
})

api.get(routes.api.index, (req: Request, res: Response) => {
  res.json({
    message: "Don Bosco Labs - API REST de Laboratorio Clínico",
    version: "2.0.0",
    status: "online",
    documentacion_openapi: "/api/docs",
    especificacion_json: "/api/docs.json",
    endpoints: {
      health: "/api/health",
      documentacion: "/api/docs",
      auth: "/api/auth/login",
      turnos: "/api/appointments",
      estudios: "/api/lab-results",
      usuarios: "/api/users",
      personal: "/api/staff"
    }
  })
})

// Health check para Render + Neon warmup
api.get(routes.api.health, async (_req: Request, res: Response) => {
  try {
    await pool.query("SELECT 1")
    res.status(200).json({ status: "ok", database: "connected" })
  } catch {
    res.status(503).json({ status: "unavailable", database: "disconnected" })
  }
})

// Autenticación y Perfil
api.post(routes.api.auth.login, login)
api.get(routes.api.auth.me, authenticateToken, getMe)

// Gestión de Usuarios (RBAC: Admin)
api.get(routes.api.users, getUsers)
api.get(`${routes.api.users}/:id`, getUserById)
api.post(routes.api.users, createUser)
api.delete(`${routes.api.users}/:id`, deleteUser)

// Turnos / Solicitudes Clínicas
api.get(routes.api.appointments, getAppointments)
api.post(routes.api.appointments, createAppointment)
api.put(`${routes.api.appointments}/:id/status`, updateAppointmentStatus)

// Resultados y Estudios Clínicos
api.get(routes.api.labResults, getLabResults)
api.post(routes.api.labResults, createLabResult)
api.put(`${routes.api.labResults}/:id`, updateLabResult)

// Personal / Staff (Compatibilidad histórica)
api.get(routes.api.staff, getStaff)
api.get(`${routes.api.staff}/:id`, getStaffById)
api.post(routes.api.staff, postStaff)
api.put(`${routes.api.staff}/:id`, putStaff)
api.delete(`${routes.api.staff}/:id`, deleteStaff)
