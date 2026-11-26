FROM node:18-alpine

WORKDIR /app

# Copiar manifiestos de dependencias
COPY package*.json ./

# Instalar dependencias
RUN npm ci

# Copiar código fuente
COPY . .

# Compilar TypeScript a JavaScript en dist/
RUN npm run build

# Exponer el puerto de Express
EXPOSE 8080

# Iniciar servidor Express en producción
CMD ["node", "dist/index.js"]
