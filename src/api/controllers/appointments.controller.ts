import { Request, Response } from "express"
import { pool } from "../db/config.js"

export const getAppointments = async (req: Request, res: Response) => {
  const { patient_id, status } = req.query
  try {
    let queryText = "SELECT * FROM appointments"
    const conditions: string[] = []
    const values: any[] = []

    if (patient_id) {
      values.push(patient_id)
      conditions.push(`patient_id = $${values.length}`)
    }
    if (status) {
      values.push(status)
      conditions.push(`status = $${values.length}`)
    }

    if (conditions.length > 0) {
      queryText += " WHERE " + conditions.join(" AND ")
    }
    queryText += " ORDER BY date DESC, time ASC"

    const response = await pool.query(queryText, values)
    return res.json(response.rows)
  } catch (error: any) {
    console.error("Error al consultar turnos:", error)
    return res.status(500).json({ message: "Error al consultar turnos", error: error.message })
  }
}

export const createAppointment = async (req: Request, res: Response) => {
  const {
    patient_id,
    patient_name,
    patient_email,
    patient_phone,
    patient_dni,
    date,
    time,
    analysis_type,
    fasting_hours,
    observations
  } = req.body

  if (!patient_name || !patient_email || !date || !analysis_type) {
    return res.status(400).json({ message: "Nombre, email, fecha y tipo de análisis son obligatorios" })
  }

  try {
    const query = {
      text: `INSERT INTO appointments (patient_id, patient_name, patient_email, patient_phone, patient_dni, date, time, analysis_type, fasting_hours, observations, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'pendiente')
             RETURNING *`,
      values: [
        patient_id || null,
        patient_name,
        patient_email,
        patient_phone || null,
        patient_dni || null,
        date,
        time || "08:00",
        analysis_type,
        fasting_hours || 8,
        observations || null
      ]
    }
    const response = await pool.query(query)
    return res.status(201).json({
      message: "Turno solicitado con éxito. Nos comunicaremos para confirmar su horario.",
      data: response.rows[0]
    })
  } catch (error: any) {
    console.error("Error al registrar turno:", error)
    return res.status(500).json({ message: "Error al solicitar turno", error: error.message })
  }
}

export const updateAppointmentStatus = async (req: Request, res: Response) => {
  const { id } = req.params
  const { status } = req.body

  const validStatuses = ["pendiente", "confirmado", "en_espera", "completado", "cancelado"]
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ message: `Estado no válido. Valores permitidos: ${validStatuses.join(", ")}` })
  }

  try {
    const query = {
      text: "UPDATE appointments SET status = $1 WHERE id = $2 RETURNING *",
      values: [status, id]
    }
    const response = await pool.query(query)
    if (response.rows.length === 0) {
      return res.status(404).json({ message: "Turno no encontrado" })
    }
    return res.json({ message: `Turno #${id} actualizado a '${status}'`, data: response.rows[0] })
  } catch (error: any) {
    return res.status(500).json({ message: "Error al actualizar estado del turno", error: error.message })
  }
}
