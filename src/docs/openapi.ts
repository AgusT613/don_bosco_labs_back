export const openApiSpec = {
  openapi: "3.0.0",
  info: {
    title: "Don Bosco Labs - API REST de Laboratorio Clínico",
    version: "2.0.0",
    description:
      "Especificación interactiva OpenAPI 3.0 para la plataforma de análisis clínicos Don Bosco Labs (Buenos Aires, Argentina). Permite probar los endpoints de autenticación RBAC, gestión de turnos, carga de protocolos de laboratorio, usuarios y personal.",
    contact: {
      name: "Soporte Técnico Don Bosco Labs",
      email: "info@donboscolabs.com.ar"
    }
  },
  servers: [
    {
      url: "http://localhost:8080",
      description: "Servidor Local de Desarrollo"
    }
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Ingresá el token JWT obtenido del endpoint /api/auth/login"
      }
    },
    schemas: {
      LoginRequest: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: {
            type: "string",
            format: "email",
            example: "admin@donboscolabs.com.ar"
          },
          password: {
            type: "string",
            example: "admin123"
          }
        }
      },
      LoginResponse: {
        type: "object",
        properties: {
          message: { type: "string", example: "Sesión iniciada correctamente" },
          token: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6..." },
          user: {
            $ref: "#/components/schemas/User"
          }
        }
      },
      User: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "Martín" },
          surname: { type: "string", example: "Palermo" },
          email: { type: "string", example: "admin@donboscolabs.com.ar" },
          dni: { type: "string", example: "23456789" },
          phone: { type: "string", example: "011-4567-8901" },
          address: { type: "string", example: "Av. Rivadavia 1234, Ramos Mejía" },
          role: {
            type: "string",
            enum: ["admin", "professional", "patient"],
            example: "admin"
          },
          health_insurance: { type: "string", example: "OSDE" },
          affiliate_number: { type: "string", example: "12345678-01" },
          created_at: { type: "string", format: "date-time" }
        }
      },
      CreateUserRequest: {
        type: "object",
        required: ["name", "surname", "email", "password", "dni", "role"],
        properties: {
          name: { type: "string", example: "Mariana" },
          surname: { type: "string", example: "Benítez" },
          email: { type: "string", example: "mariana.benitez@donboscolabs.com.ar" },
          password: { type: "string", example: "clave123" },
          dni: { type: "string", example: "35123456" },
          phone: { type: "string", example: "011-6655-4433" },
          address: { type: "string", example: "Mitre 450, Quilmes" },
          role: { type: "string", enum: ["admin", "professional", "patient"], example: "professional" },
          health_insurance: { type: "string", example: "Swiss Medical" },
          affiliate_number: { type: "string", example: "987654-01" }
        }
      },
      Appointment: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          patient_id: { type: "integer", example: 4 },
          patient_name: { type: "string", example: "Matías Duarte" },
          patient_email: { type: "string", example: "paciente@donboscolabs.com.ar" },
          patient_phone: { type: "string", example: "011-7890-1234" },
          patient_dni: { type: "string", example: "38123456" },
          date: { type: "string", format: "date", example: "2026-11-28" },
          time: { type: "string", example: "07:30" },
          analysis_type: { type: "string", example: "Hemograma Completo y Perfil Lipídico" },
          fasting_hours: { type: "integer", example: 12 },
          status: {
            type: "string",
            enum: ["pendiente", "confirmado", "en_espera", "completado", "cancelado"],
            example: "confirmado"
          },
          observations: { type: "string", example: "Ayuno de 12 horas. Traer primera orina." },
          created_at: { type: "string", format: "date-time" }
        }
      },
      CreateAppointmentRequest: {
        type: "object",
        required: ["patient_name", "patient_email", "date", "analysis_type"],
        properties: {
          patient_id: { type: "integer", example: 4 },
          patient_name: { type: "string", example: "Sofía Gómez" },
          patient_email: { type: "string", example: "sofia@ejemplo.com" },
          patient_phone: { type: "string", example: "011-9988-7766" },
          patient_dni: { type: "string", example: "40123987" },
          date: { type: "string", format: "date", example: "2026-12-01" },
          time: { type: "string", example: "08:15" },
          analysis_type: { type: "string", example: "Glucemia en Ayunas y Hepatograma" },
          fasting_hours: { type: "integer", example: 8 },
          observations: { type: "string", example: "OSDE 210 Plan Joven" }
        }
      },
      LabResult: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          appointment_id: { type: "integer", example: 3 },
          patient_id: { type: "integer", example: 4 },
          professional_name: { type: "string", example: "Dra. Florencia Gómez (Bioquímica MP 4821)" },
          study_name: { type: "string", example: "Hepatograma y Uremia" },
          study_date: { type: "string", format: "date", example: "2026-11-25" },
          status: { type: "string", enum: ["en_proceso", "listo", "validado"], example: "validado" },
          results_data: {
            type: "object",
            example: {
              "Hemoglobina": "14.8 g/dL (Ref: 13.0 - 17.0)",
              "Glucemia": "88 mg/dL (Ref: 70 - 110)"
            }
          },
          observations: { type: "string", example: "Parámetros analíticos normales." },
          created_at: { type: "string", format: "date-time" }
        }
      },
      CreateLabResultRequest: {
        type: "object",
        required: ["patient_id", "professional_name", "study_name"],
        properties: {
          appointment_id: { type: "integer", example: 1 },
          patient_id: { type: "integer", example: 4 },
          professional_name: { type: "string", example: "Dra. Florencia Gómez (Bioquímica MP 4821)" },
          study_name: { type: "string", example: "Perfil Lipídico" },
          study_date: { type: "string", format: "date", example: "2026-11-26" },
          status: { type: "string", enum: ["en_proceso", "listo", "validado"], example: "validado" },
          results_data: {
            type: "object",
            example: {
              "Colesterol Total": "180 mg/dL (Ref: < 200)",
              "Triglicéridos": "120 mg/dL (Ref: < 150)"
            }
          },
          observations: { type: "string", example: "Muestra sin interferencias ni hemólisis." }
        }
      },
      Staff: {
        type: "object",
        properties: {
          user_id: { type: "integer", example: 1 },
          name: { type: "string", example: "Martín" },
          surname: { type: "string", example: "Palermo" },
          address: { type: "string", example: "Av. Rivadavia 1234" },
          dni: { type: "string", example: "23456789" },
          email: { type: "string", example: "admin@donboscolabs.com.ar" },
          entry_date: { type: "string", format: "date" },
          role: { type: "string", example: "admin" }
        }
      }
    }
  },
  paths: {
    "/api/auth/login": {
      post: {
        tags: ["Autenticación (RBAC)"],
        summary: "Iniciar sesión en Don Bosco Labs",
        description: "Verifica credenciales contra la base de datos PostgreSQL y devuelve un JWT con el rol asignado.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginRequest" }
            }
          }
        },
        responses: {
          200: {
            description: "Inicio de sesión exitoso",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/LoginResponse" } }
            }
          },
          401: { description: "Credenciales inválidas" }
        }
      }
    },
    "/api/auth/me": {
      get: {
        tags: ["Autenticación (RBAC)"],
        summary: "Obtener perfil del usuario autenticado",
        security: [{ BearerAuth: [] }],
        responses: {
          200: {
            description: "Datos del usuario actual",
            content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } }
          },
          401: { description: "Token no provisto o inválido" }
        }
      }
    },
    "/api/appointments": {
      get: {
        tags: ["Turnos Clínicos"],
        summary: "Listar turnos",
        parameters: [
          { name: "patient_id", in: "query", schema: { type: "integer" }, description: "Filtrar por ID de paciente" },
          { name: "status", in: "query", schema: { type: "string" }, description: "Filtrar por estado (pendiente, confirmado, etc.)" }
        ],
        responses: {
          200: {
            description: "Listado de turnos",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/Appointment" } }
              }
            }
          }
        }
      },
      post: {
        tags: ["Turnos Clínicos"],
        summary: "Solicitar nuevo turno online",
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/CreateAppointmentRequest" } }
          }
        },
        responses: {
          201: {
            description: "Turno registrado exitosamente",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Appointment" } } }
          },
          400: { description: "Campos requeridos incompletos" }
        }
      }
    },
    "/api/appointments/{id}/status": {
      put: {
        tags: ["Turnos Clínicos"],
        summary: "Actualizar estado de un turno",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["status"],
                properties: {
                  status: {
                    type: "string",
                    enum: ["pendiente", "confirmado", "en_espera", "completado", "cancelado"],
                    example: "confirmado"
                  }
                }
              }
            }
          }
        },
        responses: {
          200: { description: "Estado actualizado exitosamente" },
          404: { description: "Turno no encontrado" }
        }
      }
    },
    "/api/lab-results": {
      get: {
        tags: ["Estudios y Resultados"],
        summary: "Consultar análisis clínicos y protocolos",
        parameters: [
          { name: "patient_id", in: "query", schema: { type: "integer" }, description: "Filtrar resultados por ID de paciente" }
        ],
        responses: {
          200: {
            description: "Listado de análisis clínicos",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/LabResult" } }
              }
            }
          }
        }
      },
      post: {
        tags: ["Estudios y Resultados"],
        summary: "Cargar y validar un protocolo de análisis clínico (Bioquímico)",
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/CreateLabResultRequest" } }
          }
        },
        responses: {
          201: {
            description: "Protocolo registrado exitosamente",
            content: { "application/json": { schema: { $ref: "#/components/schemas/LabResult" } } }
          }
        }
      }
    },
    "/api/lab-results/{id}": {
      put: {
        tags: ["Estudios y Resultados"],
        summary: "Actualizar resultado de estudio clínico",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  status: { type: "string", enum: ["en_proceso", "listo", "validado"] },
                  results_data: { type: "object" },
                  observations: { type: "string" }
                }
              }
            }
          }
        },
        responses: {
          200: { description: "Estudio actualizado exitosamente" },
          404: { description: "Estudio no encontrado" }
        }
      }
    },
    "/api/users": {
      get: {
        tags: ["Gestión de Usuarios (Admin)"],
        summary: "Listar usuarios del sistema con roles",
        parameters: [
          { name: "role", in: "query", schema: { type: "string", enum: ["admin", "professional", "patient"] } }
        ],
        responses: {
          200: {
            description: "Lista de usuarios",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/User" } }
              }
            }
          }
        }
      },
      post: {
        tags: ["Gestión de Usuarios (Admin)"],
        summary: "Crear nuevo usuario con rol",
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/CreateUserRequest" } }
          }
        },
        responses: {
          201: {
            description: "Usuario creado exitosamente",
            content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } }
          }
        }
      }
    },
    "/api/users/{id}": {
      get: {
        tags: ["Gestión de Usuarios (Admin)"],
        summary: "Obtener usuario por ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } } },
          404: { description: "Usuario no encontrado" }
        }
      },
      delete: {
        tags: ["Gestión de Usuarios (Admin)"],
        summary: "Eliminar usuario del sistema",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Usuario eliminado exitosamente" },
          404: { description: "Usuario no encontrado" }
        }
      }
    },
    "/api/staff": {
      get: {
        tags: ["Personal / Staff (Compatibilidad)"],
        summary: "Listar integrantes del personal",
        responses: {
          200: {
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/Staff" } }
              }
            }
          }
        }
      },
      post: {
        tags: ["Personal / Staff (Compatibilidad)"],
        summary: "Registrar integrante de personal",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "surname", "email", "password"],
                properties: {
                  name: { type: "string" },
                  surname: { type: "string" },
                  email: { type: "string" },
                  password: { type: "string" },
                  dni: { type: "string" },
                  address: { type: "string" }
                }
              }
            }
          }
        },
        responses: {
          200: { description: "Personal registrado" }
        }
      }
    },
    "/api/staff/{id}": {
      get: {
        tags: ["Personal / Staff (Compatibilidad)"],
        summary: "Obtener personal por ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { content: { "application/json": { schema: { $ref: "#/components/schemas/Staff" } } } },
          404: { description: "Personal no encontrado" }
        }
      },
      put: {
        tags: ["Personal / Staff (Compatibilidad)"],
        summary: "Modificar datos de personal",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { type: "object" } } }
        },
        responses: {
          200: { description: "Personal actualizado" }
        }
      },
      delete: {
        tags: ["Personal / Staff (Compatibilidad)"],
        summary: "Eliminar personal",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Personal eliminado" }
        }
      }
    }
  }
}
