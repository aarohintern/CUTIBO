# Cutibo Kids Bay

Full-stack replica of [cutibo.in](https://www.cutibo.in/): a kids' boutique storefront with an admin dashboard.

- **Live site:** https://cutibo-store.vercel.app
- **API health check:** https://cutibo-api.vercel.app/api/health
- **Admin:** https://cutibo-store.vercel.app/admin/login (login details shared on request)

## Tech stack (PERN)

PostgreSQL (Neon) · Express · React (Vite, Tailwind CSS) · Node.js · deployed on Vercel

## Features

- **Storefront:** home page, category and product pages, search, cart, checkout with coupons, sign-in and registration, order history with PDF invoices, gallery. Fully responsive.
- **Admin dashboard:** sales overview, live admins, and management of products, orders, invoices, coupons, banners, offers, gallery, staff accounts and roles (admin and staff).
- **Backend:** JWT login with role-based access, orders saved in a single database transaction (stock, coupon and order together), prices always calculated on the server.

## Project structure

```
server/   Express API (routes, controllers, middleware) and db/schema.sql
client/   React app: src/store (storefront), src/admin (dashboard), src/shared
```

## Run locally

Requires Node.js 18+ and a PostgreSQL database (a free Neon project works).

```bash
# backend
cd server
cp .env.example .env     # fill in DATABASE_URL and JWT_SECRET
npm install
npm run seed             # creates tables, an admin user and sample products
npm run dev              # http://localhost:5000

# frontend (new terminal)
cd client
npm install
npm run dev              # http://localhost:5173
```

**Environment variables** (server `.env`): `DATABASE_URL`, `DATABASE_SSL`, `JWT_SECRET`, `CLIENT_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`. Frontend (production only): `VITE_API_URL`. Real `.env` files are not committed.

## Deployment

Two Vercel projects from this repository: `server` (Root Directory `server`) and `client` (Root Directory `client`, Vite). Every push to `main` redeploys automatically.

## Team

- **Hannah Johnson:** authentication and roles, orders and invoices, staff, dashboard, admin panel, cart, checkout and account pages, API deployment
- **Aiswarya:** storefront design and pages, product, category, content and coupon APIs, frontend deployment
