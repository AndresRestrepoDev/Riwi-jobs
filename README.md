# Riwi Jobs Project

Este proyecto consiste en un sistema de gestión de vacantes de empleo (Backend en NestJS) y un cliente web para visualizarlas y aplicar (Frontend en Vanilla JS).

## Coder

- Andres Restrepo

## Requisitos Previos

- Node.js (v18+ recomendado)
- PostgreSQL
- npm

## Configuracion y ejecucion (paso a paso)

### Backend

1. Navegar a la carpeta del backend:
    ```bash
    cd backend
    ```

2. Instalar dependencias:
    ```bash
    npm install
    ```

3. Variables de entorno:
   - Crear un archivo `.env` en `backend/` basado en `.env.example`.
   - Asegurarse de usar el puerto **3002**.

   Ejemplo:
    ```env
    DB_HOST=localhost
    DB_PORT=5432
    DB_USERNAME=postgres
    DB_PASSWORD=tu_password
    DB_NAME=riwi_jobs
    JWT_SECRET=supersecretkey
    PORT=3002
    ```

4. Base de datos:
   - Crear una base de datos vacia en PostgreSQL:
    ```sql
    CREATE DATABASE riwi_jobs;
    ```
   - El backend usa TypeORM con `synchronize: true` para crear tablas.

5. (Opcional) Seeder:
    ```bash
    npx ts-node src/database/seeds/run-seed.ts
    ```

   Datos creados:
   - Admin: `admin@riwi.io` / `123456`
   - Gestor: `gestor@riwi.io` / `123456`

6. Iniciar el servidor:
    ```bash
    npm run start:dev
    ```

7. Ejecutar pruebas:
    ```bash
    npm run test
    ```

8. Cobertura de pruebas:
    ```bash
    npm run test:cov
    ```

### Frontend

1. Ubicacion:
   - El frontend esta en la carpeta `frotend/`.

2. Ejecucion:
   - Abrir `frotend/index.html` en el navegador.
   - Opcional: usar Live Server en VS Code.

## Swagger

- URL: `http://localhost:3002/api/docs`

## Ejemplos de Endpoints

- Auth login:
  - `POST /api/auth/login`
- Vacantes:
  - `GET /api/vacancies`
  - `POST /api/vacancies`
  - `PATCH /api/vacancies/:id`
  - `DELETE /api/vacancies/:id`
- Postulaciones:
  - `POST /api/applications`
  - `GET /api/applications/my-applications`
  - `DELETE /api/applications/:id`

## Importante

- **CORS**: El backend está configurado para aceptar peticiones, pero si tienes problemas de bloqueo, verifica que `app.enableCors()` esté activo en `main.ts`.
- **Puerto**: Si cambias el puerto del backend, recuerda actualizar la constante `API_BASE_URL` en `frotend/js/config.js`.

---
*Desarrollado para la prueba técnica de Riwi.*
