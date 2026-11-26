export type UserRole = "admin" | "professional" | "patient"

export interface User {
  id: number
  name: string
  surname: string
  email: string
  password?: string
  dni: string
  phone?: string
  address?: string
  role: UserRole
  health_insurance?: string
  affiliate_number?: string
  created_at?: string
}

export interface Appointment {
  id: number
  patient_id?: number
  patient_name: string
  patient_email: string
  patient_phone?: string
  patient_dni: string
  date: string
  time: string
  analysis_type: string
  fasting_hours: number
  status: "pendiente" | "confirmado" | "en_espera" | "completado" | "cancelado"
  observations?: string
  created_at?: string
}

export interface LabResult {
  id: number
  appointment_id?: number
  patient_id: number
  professional_name: string
  study_name: string
  study_date: string
  status: "en_proceso" | "listo" | "validado"
  results_data: Record<string, string>
  observations?: string
  created_at?: string
}

export interface AuthTokenPayload {
  id: number
  email: string
  role: UserRole
  name: string
  surname: string
}
