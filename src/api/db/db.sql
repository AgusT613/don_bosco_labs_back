-- Script de inicialización de Base de Datos para Don Bosco Labs
-- Esquema relacional para Laboratorio de Análisis Clínicos con RBAC

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    surname VARCHAR(80) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    dni VARCHAR(15) NOT NULL UNIQUE,
    phone VARCHAR(30),
    address VARCHAR(120),
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'professional', 'patient')),
    health_insurance VARCHAR(80), -- Obra Social / Prepaga (OSDE, Swiss Medical, PAMI, etc.)
    affiliate_number VARCHAR(50), -- Nro de afiliado
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de compatibilidad para el backend original 'staff'
CREATE TABLE IF NOT EXISTS staff (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(45) DEFAULT NULL,
    surname VARCHAR(45) DEFAULT NULL,
    address VARCHAR(50) DEFAULT NULL,
    dni VARCHAR(15) DEFAULT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    entry_date DATE DEFAULT CURRENT_DATE,
    area_id INT DEFAULT 1,
    job_position_id INT DEFAULT 1,
    role VARCHAR(20) DEFAULT 'professional'
);

-- Tabla de Turnos Clínicos
CREATE TABLE IF NOT EXISTS appointments (
    id SERIAL PRIMARY KEY,
    patient_id INT REFERENCES users(id) ON DELETE CASCADE,
    patient_name VARCHAR(100),
    patient_email VARCHAR(100),
    patient_phone VARCHAR(30),
    patient_dni VARCHAR(15),
    date DATE NOT NULL,
    time VARCHAR(10) NOT NULL,
    analysis_type VARCHAR(100) NOT NULL, -- 'Hemograma Completo', 'Perfil Lipídico', 'Glucemia en Ayunas', etc.
    fasting_hours INT DEFAULT 8,
    status VARCHAR(20) NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'confirmado', 'en_espera', 'completado', 'cancelado')),
    observations TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Resultados de Análisis Clínicos
CREATE TABLE IF NOT EXISTS lab_results (
    id SERIAL PRIMARY KEY,
    appointment_id INT REFERENCES appointments(id) ON DELETE SET NULL,
    patient_id INT REFERENCES users(id) ON DELETE CASCADE,
    professional_name VARCHAR(100) NOT NULL,
    study_name VARCHAR(100) NOT NULL,
    study_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status VARCHAR(20) NOT NULL DEFAULT 'en_proceso' CHECK (status IN ('en_proceso', 'listo', 'validado')),
    results_data JSONB DEFAULT '{}',
    observations TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Inserción de Datos Iniciales (Usuarios Semilla con Roles)
INSERT INTO users (name, surname, email, password, dni, phone, address, role, health_insurance, affiliate_number)
VALUES 
('Martín', 'Palermo', 'admin@donboscolabs.com.ar', 'admin123', '23456789', '011-4567-8901', 'Av. Rivadavia 1234, Ramos Mejía', 'admin', 'OSDE', '12345678-01'),
('Florencia', 'Gómez', 'bioquimica@donboscolabs.com.ar', 'bio123', '31234567', '011-5678-9012', 'Belgrano 450, Quilmes', 'professional', 'Swiss Medical', '87654321-02'),
('Carlos', 'Romero', 'extraccionista@donboscolabs.com.ar', 'ext123', '29876543', '011-6789-0123', 'Mitre 789, Bernal', 'professional', 'Galeno', '55667788-01'),
('Matías', 'Duarte', 'paciente@donboscolabs.com.ar', 'paciente123', '38123456', '011-7890-1234', 'Don Bosco 321, Bernal', 'patient', 'OSDE 310', '99887766-03'),
('Sofía', 'López', 'sofia.lopez@donboscolabs.com.ar', 'paciente123', '41567890', '011-8901-2345', 'San Martín 1500, Quilmes', 'patient', 'PAMI', '11223344-00')
ON CONFLICT (email) DO NOTHING;

-- Semilla para compatibilidad con tabla staff original
INSERT INTO staff (name, surname, address, dni, email, password, role)
VALUES
('Martín', 'Palermo', 'Av. Rivadavia 1234', '23456789', 'admin@donboscolabs.com.ar', 'admin123', 'admin'),
('Florencia', 'Gómez', 'Belgrano 450', '31234567', 'bioquimica@donboscolabs.com.ar', 'bio123', 'professional'),
('Carlos', 'Romero', 'Mitre 789', '29876543', 'extraccionista@donboscolabs.com.ar', 'ext123', 'professional')
ON CONFLICT (email) DO NOTHING;

-- Semilla de Turnos con subconsulta de ID segura y comprobación de duplicados
INSERT INTO appointments (patient_id, patient_name, patient_email, patient_phone, patient_dni, date, time, analysis_type, fasting_hours, status, observations)
SELECT u.id, 'Matías Duarte', 'paciente@donboscolabs.com.ar', '011-7890-1234', '38123456', CURRENT_DATE + INTERVAL '1 day', '07:30', 'Hemograma Completo y Perfil Lipídico', 12, 'confirmado', 'Ayuno de 12 horas. Traer primera orina de la mañana.'
FROM users u WHERE u.email = 'paciente@donboscolabs.com.ar'
AND NOT EXISTS (
    SELECT 1 FROM appointments WHERE patient_email = 'paciente@donboscolabs.com.ar' AND analysis_type = 'Hemograma Completo y Perfil Lipídico'
);

INSERT INTO appointments (patient_id, patient_name, patient_email, patient_phone, patient_dni, date, time, analysis_type, fasting_hours, status, observations)
SELECT u.id, 'Sofía López', 'sofia.lopez@donboscolabs.com.ar', '011-8901-2345', '41567890', CURRENT_DATE + INTERVAL '2 day', '08:15', 'Glucemia en Ayunas y Hemoglobina Glicosilada', 8, 'pendiente', 'Control trimestral de diabetes.'
FROM users u WHERE u.email = 'sofia.lopez@donboscolabs.com.ar'
AND NOT EXISTS (
    SELECT 1 FROM appointments WHERE patient_email = 'sofia.lopez@donboscolabs.com.ar' AND analysis_type = 'Glucemia en Ayunas y Hemoglobina Glicosilada'
);

INSERT INTO appointments (patient_id, patient_name, patient_email, patient_phone, patient_dni, date, time, analysis_type, fasting_hours, status, observations)
SELECT u.id, 'Matías Duarte', 'paciente@donboscolabs.com.ar', '011-7890-1234', '38123456', CURRENT_DATE - INTERVAL '3 day', '08:00', 'Hepatograma y Uremia', 8, 'completado', 'Estudio completado con éxito.'
FROM users u WHERE u.email = 'paciente@donboscolabs.com.ar'
AND NOT EXISTS (
    SELECT 1 FROM appointments WHERE patient_email = 'paciente@donboscolabs.com.ar' AND analysis_type = 'Hepatograma y Uremia'
);

-- Semilla de Resultados de Análisis
INSERT INTO lab_results (appointment_id, patient_id, professional_name, study_name, study_date, status, results_data, observations)
SELECT 
    a.id,
    a.patient_id,
    'Dra. Florencia Gómez (Bioquímica MP 4821)',
    'Hepatograma y Uremia',
    CURRENT_DATE - INTERVAL '2 day',
    'validado',
    '{"Glóbulos Rojos": "4.800.000 /mm3 (Ref: 4.5M - 5.5M)", "Hemoglobina": "14.8 g/dL (Ref: 13.0 - 17.0)", "Hematocrito": "44 % (Ref: 40 - 50)", "Glucemia": "88 mg/dL (Ref: 70 - 110)", "Colesterol Total": "175 mg/dL (Ref: < 200)", "Uremia": "32 mg/dL (Ref: 15 - 45)"}',
    'Parámetros analíticos dentro de los rangos de referencia normales. Sin signos de hepatopatía.'
FROM appointments a
WHERE a.patient_email = 'paciente@donboscolabs.com.ar' AND a.analysis_type = 'Hepatograma y Uremia'
AND NOT EXISTS (
    SELECT 1 FROM lab_results WHERE study_name = 'Hepatograma y Uremia'
)
LIMIT 1;
