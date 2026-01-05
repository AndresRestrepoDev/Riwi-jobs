# Riwi Jobs Project

Este proyecto consiste en un sistema de gestión de vacantes de empleo (Backend en NestJS) y un cliente web para visualizarlas y aplicar (Frontend en Vanilla JS).

## Requisitos Previos

- Node.js (v18+ recomendado)
- PostgreSQL
- npm

## Configuración del Backend

1. **Navegar a la carpeta del backend:**

   ```bash
   cd backend
   ```

2. **Instalar dependencias:**

   ```bash
   npm install
   ```

3. **Variables de Entorno:**
   Crea un archivo `.env` en la raíz de la carpeta `backend` basándote en `.env.example`.
   Asegúrate de configurar el puerto a **3002** como se requiere para el frontend.

   Ejemplo `.env`:

   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=tu_password
   DB_NAME=riwi_jobs
   JWT_SECRET=supersecretkey
   PORT=3002
   ```

4. **Base de Datos:**
   Debes crear una base de datos vacía en PostgreSQL llamada `riwi_jobs` (o el nombre que hayas puesto en `DB_NAME`).

   ```sql
   CREATE DATABASE riwi_jobs;
   ```

   *El backend utilizará TypeORM con `synchronize: true` para crear las tablas automáticamente al iniciar.*

5. **Correr el Seeder (Datos de Prueba):**
   El proyecto incluye un script para poblar la base de datos con usuarios iniciales (Admin y Gestor).

   Para ejecutarlo, usa el siguiente comando desde la carpeta `backend`:

   ```bash
   npx ts-node src/database/seeds/run-seed.ts
   ```

   **Datos creados:**
   - **Admin**: `admin@riwi.io` / `123456`
   - **Gestor**: `gestor@riwi.io` / `123456`

6. **Iniciar el Servidor:**

   ```bash
   npm run start:dev
   ```

   El servidor correrá en `http://localhost:3002/api`.

## Uso del Frontend

El frontend está construido con HTML, CSS y Vanilla JS. No requiere instalación de paquetes npm para correr, aunque se recomienda usar "Live Server" o simplemente abrir el archivo en el navegador.

1. **Ubicación:**
   Todo el código fuente del frontend está en la carpeta `frontend/`.

2. **Ejecución:**
   Simplemente abre el archivo `frontend/index.html` en tu navegador web favorito (Chrome, Firefox, etc.).

   O si tienes una extensión como Live Server en VS Code, úsala para una mejor experiencia.

3. **Funcionalidades por Rol:**

   - **Coder (Candidato):**
     - Regístrate desde la pantalla de login ("Regístrate como Coder").
     - Inicia sesión.
     - Ver lista de vacantes activas.
     - Aplicar a vacantes.
     - Ver "Mis Aplicaciones".

   - **Admin / Gestor:**
     - Inicia sesión con las credenciales del seeder (`admin@riwi.io` o `gestor@riwi.io`).
     - Ver lista de vacantes.
     - Crear nuevas vacantes y editarlas.
     - Ver todas las aplicaciones (Botón "Ver Aplicaciones" en cada tarjeta de vacante o en el menú).

## Importante

- **CORS**: El backend está configurado para aceptar peticiones, pero si tienes problemas de bloqueo, verifica que `app.enableCors()` esté activo en `main.ts`.
- **Puerto**: Si cambias el puerto del backend, recuerda actualizar la constante `API_URL` en `frontend/app.js`.

---
*Desarrollado para la prueba técnica de Riwi.*
