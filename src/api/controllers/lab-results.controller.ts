import { Request, Response } from "express"
import { pool } from "../db/config.js"

export const getLabResults = async (req: Request, res: Response) => {
  const { patient_id } = req.query
  try {
    let queryText = "SELECT * FROM lab_results"
    const values: any[] = []

    if (patient_id) {
      queryText += " WHERE patient_id = $1"
      values.push(patient_id)
    }
    queryText += " ORDER BY study_date DESC"

    const response = await pool.query(queryText, values)
    return res.json(response.rows)
  } catch (error: any) {
    console.error("Error al consultar resultados de laboratorio:", error)
    return res.status(500).json({ message: "Error al consultar análisis", error: error.message })
  }
}

export const createLabResult = async (req: Request, res: Response) => {
  const {
    appointment_id,
    patient_id,
    professional_name,
    study_name,
    study_date,
    status,
    results_data,
    observations
  } = req.body

  if (!patient_id || !professional_name || !study_name) {
    return res.status(400).json({ message: "ID de paciente, profesional y nombre del estudio son obligatorios" })
  }

  try {
    const query = {
      text: `INSERT INTO lab_results (appointment_id, patient_id, professional_name, study_name, study_date, status, results_data, observations)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING *`,
      values: [
        appointment_id || null,
        patient_id,
        professional_name,
        study_name,
        study_date || new Date().toISOString().split("T")[0],
        status || "en_proceso",
        JSON.stringify(results_data || {}),
        observations || null
      ]
    }
    const response = await pool.query(query)
    return res.status(201).json({ message: "Estudio clínico registrado con éxito", data: response.rows[0] })
  } catch (error: any) {
    console.error("Error al registrar resultado:", error)
    return res.status(500).json({ message: "Error al guardar resultado", error: error.message })
  }
}

export const updateLabResult = async (req: Request, res: Response) => {
  const { id } = req.params
  const { status, results_data, observations } = req.body

  try {
    const query = {
      text: `UPDATE lab_results 
             SET status = COALESCE($1, status), 
                 results_data = COALESCE($2, results_data), 
                 observations = COALESCE($3, observations)
             WHERE id = $4 RETURNING *`,
      values: [
        status || null,
        results_data ? JSON.stringify(results_data) : null,
        observations || null,
        id
      ]
    }
    const response = await pool.query(query)
    if (response.rows.length === 0) {
      return res.status(404).json({ message: "Estudio no encontrado" })
    }
    return res.json({ message: `Estudio #${id} actualizado exitosamente`, data: response.rows[0] })
  } catch (error: any) {
    return res.status(500).json({ message: "Error al actualizar estudio", error: error.message })
  }
}
