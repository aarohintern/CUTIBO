# Cutibo backend (Express + PostgreSQL)

## Run
1. `cp .env.example .env` and fill DATABASE_URL + JWT_SECRET
2. `npm install`
3. `npm run seed`   (creates tables from db/schema.sql, an admin user, sample products)
4. `npm run dev`

## Folders
- db/schema.sql   - all tables, keys and checks (open this in the technical session)
- src/routes      - URLs + role guards
- src/controllers - request logic with plain SQL
- src/middleware  - JWT auth, role check, error handler
- api/index.js + vercel.json - Vercel deployment entry

## Database (Neon, free, works with Vercel)
Create a project on neon.tech, copy the connection string into DATABASE_URL, set DATABASE_SSL=true.
Browse tables in Neon's SQL editor, pgAdmin or DBeaver.
