# Cutibo: team guide

Task: replicate https://www.cutibo.in/ (pages, UI, functionality), fully responsive, deployed on Vercel, with an admin dashboard. We must both be able to explain the whole project in the technical session.

**Deadline: Thursday 24 Dec 2026, evening.**

## 1. Stack (PERN)
| Part | Tech |
|---|---|
| Database | PostgreSQL on Neon |
| Backend | Node.js + Express, plain SQL with `pg`, JWT login |
| Frontend | React (Vite) + Tailwind CSS + React Router |
| Deploy | Vercel (two projects: `server` and `client`) |

## 2. Who owns what
Each of us owns **whole features**: the database table, the API (backend) and the screens (store page and admin page). That way both of us do backend and frontend, and we never edit the same files.

**The rule that prevents merge conflicts: only edit files you own. Need a change in the other person's file? Message them.**

### Hannah: Auth, Orders, Staff and Dashboard
| Layer | Files |
|---|---|
| Backend | `server/src/controllers|routes/` `auth`, `orders`, `staff`, `admin` (dashboard, live admins, customers) |
| Admin pages | `client/src/admin/pages/` `Login`, `Overview`, `LiveAdmins`, `Orders`, `Invoices`, `Staff` |
| Store pages | `client/src/store/` `Auth.jsx`, `Cart.jsx`, `Checkout.jsx`, `MyOrders.jsx`, `CartContext.jsx` |
| Shared | `client/src/shared/`, `App.jsx`, `main.jsx`, `AdminApp.jsx`, `AdminLayout.jsx`, `server/src/app.js`, `middleware/`, `utils/`, `config/` |
| Deploy | Backend on Vercel + Neon database |

### Aiswarya: Catalog, Content, Coupons and Store look
| Layer | Files |
|---|---|
| Backend | `server/src/controllers|routes/` `products`, `categories`, `coupons`, `content` (banners, offers, gallery, assets), `upload` (image upload) |
| Admin pages | `client/src/admin/pages/` `Products`, `Trending`, `Offers`, `GalleryImages`, `Assets`, `Banners`, `Coupons` |
| Store pages | `client/src/store/` `Home.jsx`, `Shop.jsx`, `ProductPage.jsx`, `Gallery.jsx`, `StoreLayout.jsx` (header, footer), `ui.jsx`, `StoreApp.jsx` (store routes), any new store page |
| Deploy | Frontend on Vercel (`client/`) + README |

Every file starts with a comment saying who owns it.

### Shared files nobody edits casually
`server/db/schema.sql`, `server/src/app.js`, `client/src/App.jsx`, `AdminApp.jsx`. All routes are already registered, so you never need to. For **database changes** after today, do not edit `schema.sql`. Add your own file in `server/db/migrations/` (see the README there) and run `npm run migrate`.

### Where our features meet (agreed contracts)
- Checkout (Hannah) calls `POST /api/coupons/validate` and `POST /api/orders`; coupons are Aiswarya's API and orders are Hannah's.
- The store (Aiswarya) reads products, categories and content; the admin Products page (Aiswarya) changes them.
- Orders reduce product stock inside the order transaction (Hannah's code touches the `products` table, but only the `stock` and `sold_count` columns).
- If you change the shape of an API response, tell the other person first.

## 3. What is already built, and what is left
The starter code already runs end to end (browse, cart, coupon, order, invoice, admin overview). You each own your part from here: read it, improve it, finish it, and be ready to explain it.

**Hannah, still to do**
1. Admin Orders page: list with status filter, view items, change status (placed, confirmed, shipped, delivered, cancelled).
2. Admin Invoices page: list orders and open the PDF invoice.
3. Admin Staff accounts page: list, create, disable, delete.
4. Polish Cart, Checkout (form validation, saved addresses, confirmation) and My orders; mobile layout for those pages. Optional: Razorpay test payments.
5. Test every API with Postman, then deploy the backend.

**Aiswarya, still to do**
1. Admin Products page: add and edit form (name, price, MRP, category, sizes, stock, images), search and filters.
2. Image upload API (`server/src/routes/upload.js`, for example Cloudinary with `multer`) and use it in the Products, Banners and Gallery forms.
3. Admin pages for Trending, Offers, Gallery images, Visual assets, Banners and Coupons. They all use the same generic API (`/api/content/...` and `/api/coupons`), so build one reusable table-and-form component and reuse it.
4. Compare with https://www.cutibo.in/, list every page and section, and build what is missing. Match the look (brand pink `#ee3366`, plum `#ac2188`). Show banners and offers from the API on the home page.
5. Responsive layout everywhere (test at 360px, 768px and 1280px), loading, empty and error states, then deploy the frontend.

## 4. Setup (both of you)
```
git clone https://github.com/aarohintern/CUTIBO.git
cd CUTIBO
```
**Backend** (needs Node 18+):
```
cd server
cp .env.example .env      # on Windows: copy .env.example .env
```
Fill `.env`: ask Hannah privately for `DATABASE_URL` (never post it in chat groups or GitHub) and set `DATABASE_SSL=true` and any `JWT_SECRET`. Then:
```
npm install
npm run dev               # API on http://localhost:5000
```
(`npm run seed` is already done on the shared database. Do not run it again.)

**Frontend** (new terminal):
```
cd client
npm install
npm run dev               # site on http://localhost:5173, admin on /admin
```
Customers and the admin use the same login API. Admin login: ask Hannah for the admin email and password.

## 5. API reference (base URL `/api`, JSON, snake_case fields)
Send the login token as `Authorization: Bearer <token>` where marked. The helper `client/src/shared/api.js` already does this: `import api from '../shared/api'`.

**Auth**
- `POST /auth/register` `{ name, email, password }` returns `{ token, user }`
- `POST /auth/login` `{ email, password }` returns `{ token, user }`
- `GET /auth/me` (token)

**Products and categories** (public)
- `GET /categories` returns `[{ id, name, slug, image }]`
- `GET /products?q=&category=<slug>&age_group=&minPrice=&maxPrice=&sort=&trending=true&page=&limit=`
  `sort` is `newest`, `price-asc`, `price-desc` or `popular`. Returns `{ items, total, page, pages }`.
- `GET /products/:slug`
- Product fields: `id, name, slug, description, price, mrp, category_name, category_slug, images[], sizes[], age_group, stock, is_trending, sold_count`

**Cart and orders**
- `POST /coupons/validate` (token) `{ code, subtotal }` returns `{ code, discount }`
- `POST /orders` (token) `{ items:[{product_id, qty, size}], shipping_address:{full_name, phone, line1, city, state, pincode}, coupon_code, payment_method:'cod' }`. Prices are recalculated on the server.
- `GET /orders/mine` (token) orders with their `items`
- `GET /orders/:id/invoice` (token) PDF. Fetch with `responseType: 'blob'`, as in `MyOrders.jsx`.

**Site content** (public, only active items): `GET /content/banners`, `/content/offers`, `/content/gallery`, `/content/assets`
- banner: `id, title, image, link, position, sort_order`
- offer: `id, title, description, badge, starts_at, ends_at`
- gallery: `id, image, caption`
- assets: `key, label, url` (for example key `logo`)

Need a new endpoint or field? Message Hannah with exactly what you need.

## 6. Git workflow (no merge conflicts if we follow it)
Set your name once on your laptop:
```
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"
```
Never work directly on `main`. Each of us has our own branches.

Start of each work session:
```
git checkout main
git pull
git checkout -b store-home        # any new branch name, e.g. store-cart, admin-orders
```
Save work often:
```
git add .
git commit -m "Short message about what changed"
git push -u origin store-home
```
Then on GitHub click **Compare & pull request**, then **Merge pull request**. After merging, everyone runs `git checkout main` and `git pull`.

Rules:
- **Before `git add .`, run `git status`. If `.env` is listed, stop.** The repo is public, so secrets must never be pushed.
- Only edit files you own (section 2).
- Pull from `main` at the start of every session.
- If git shows a conflict, do not force-push or delete anything. Send a screenshot to the other person.

## 7. Deployment (Thursday afternoon)
1. **Backend (Hannah):** Vercel, import the repo, Root Directory `server`. Env vars: `DATABASE_URL`, `DATABASE_SSL=true`, `JWT_SECRET`, `CLIENT_URL` (the frontend URL). Check `<backend-url>/api/health` shows `{"ok":true}`.
2. **Frontend (Aiswarya):** Vercel, import the repo, Root Directory `client`, framework Vite. Env var `VITE_API_URL=<backend-url>/api`. Hannah shares the backend URL once it is live.
3. Test the live site end to end, on a phone too.

## 8. Timeline
- **Wed 23 Dec (tonight):** both set up and running locally. Start your own list from section 3.
- **Thu 24 Dec morning:** finish your pages and APIs, push to your branch, merge to `main` as you finish each feature.
- **Thu afternoon:** deploy (backend first, then frontend with the backend URL), test the live site on a phone, submit the GitHub and live links.
- **Before the session:** 20 minutes each to walk the other through your part. The evaluators will ask each of us about frontend, backend, database, APIs, architecture and deployment.
