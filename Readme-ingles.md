# Riwi Jobs Project

This project consists of a job vacancy management system (Backend in NestJS) and a web client to view and apply for them (Frontend in Vanilla JS).

## Coder

- Andres Restrepo

## Prerequisites

- Node.js (v18+ recommended)
- PostgreSQL
- npm

## Configuration and execution (step by step)

### Backend

1. Navigate to the backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Environment variables:
   - Create a `.env` file in `backend/` based on `.env.example`.
   - Make sure to use port **3002**.

   Example:
```env
    DB_HOST=localhost
    DB_PORT=5432
    DB_USERNAME=postgres
    DB_PASSWORD=your_password
    DB_NAME=riwi_jobs
    JWT_SECRET=supersecretkey
    PORT=3002
    ```

4. Database:
   - Create an empty database in PostgreSQL:
    ```sql
    CREATE DATABASE riwi_jobs;
    ```
   - The backend uses TypeORM with `synchronize: true` to create tables.

5. (Optional) Seeder:
```bash
npx ts-node src/database/seeds/run-seed.ts
```

Data created:
- Admin: `admin@riwi.io` / `123456`
- Manager: `gestor@riwi.io` / `123456`

6. Start the server:
```bash
npm run start:dev
```

7. Run tests:
```bash
npm run test
```

8. Test coverage:
```bash
npm run test:cov
```

### Frontend

1. Location:
   - The frontend is in the `frotend/` folder.

2. Execution:
   - Open `frotend/index.html` in your browser.
   - Optional: use Live Server in VS Code.

## Swagger

- URL: `http://localhost:3002/api/docs`

## Endpoint Examples

- Auth login:
  - `POST /api/auth/login`
- Vacancies:
  - `GET /api/vacancies`
  - `POST /api/vacancies`
  - `PATCH /api/vacancies/:id`
  - `DELETE /api/vacancies/:id`
- Applications:
  - `POST /api/applications`
  - `GET /api/applications/my-applications`
  - `DELETE /api/applications/:id`

## Important

- **CORS**: The backend is configured to accept requests, but if you encounter blocking issues, verify that `app.enableCors()` is active in `main.ts`.
- **Port**: If you change the backend port, remember to update the `API_BASE_URL` constant in `frotend/js/config.js`.

---
*Developed for Riwi's technical test.*