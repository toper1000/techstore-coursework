# TechStore

A full-stack e-commerce web application for premium electronics, built with a strict object-oriented architecture on the backend.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS 4
- **Icons:** Lucide React
- **Database:** PostgreSQL 16 (via Docker)
- **ORM:** Prisma 7 with `@prisma/adapter-pg`
- **Backend Logic:** Server Actions wrapping OOP services and repositories
- **State Management:** Redux Toolkit (shopping cart)
- **Forms & Validation:** React Hook Form + Zod
- **Authentication:** NextAuth.js v5 (Credentials + Google OAuth)
- **Payments:** Stripe (test mode)
- **Password Hashing:** bcryptjs

## Architecture

The backend follows a strict three-layer object-oriented architecture using ES6 classes:

```
Server Actions  →  Services  →  Repositories  →  DatabaseContext  →  Prisma
   (lib/actions)  (lib/services)  (lib/repositories)   (lib/database.ts)
```

- **`DatabaseContext`** — A singleton class that manages the single Prisma client instance for the entire application.
- **Repositories** (`UserRepository`, `ProductRepository`, `OrderRepository`) — Encapsulate all database access. They extend a `BaseRepository` abstract class that injects the shared Prisma client via the singleton.
- **Services** (`UserService`, `ProductService`, `OrderService`, `PaymentService`) — Contain business logic, validation, and orchestrate calls between multiple repositories.
- **Server Actions** (`auth.actions.ts`, `product.actions.ts`, `order.actions.ts`, `payment.actions.ts`) — Thin controllers that instantiate services and forward the result to the UI. They handle authentication checks and authorization.

This separation ensures that database details never leak into UI components, business rules live in one place, and every entity has a clear ownership boundary.

## Features

- **Authentication:** Sign up with email + password, sign in with credentials or Google OAuth, JWT sessions.
- **Product Catalog:** Server-rendered grid with category filter, search, and pagination.
- **Product Details:** Dynamic route with full image, description, stock indicator, related products, and SEO metadata.
- **Shopping Cart:** Global Redux Toolkit state with add, update quantity, remove, and clear.
- **Checkout:** Shipping address form with Zod validation, redirects to Stripe Checkout, fulfillment via Stripe webhook + success-page reconciliation.
- **My Orders:** Per-user order history with status badges and itemised totals.
- **Admin Dashboard:** Protected route with revenue stats, full orders table, and live order-status updates. Restricted to users with the `ADMIN` role via middleware.
- **Route Protection:** Edge-runtime proxy (Next.js 16's `proxy.ts`) enforces authentication and role checks before requests reach the server.

## Project Structure

```
app/                          App Router pages and route handlers
  api/auth/[...nextauth]/     NextAuth.js v5 endpoint
  api/webhooks/stripe/        Stripe webhook handler
  admin/                      Admin dashboard (ADMIN-only)
  auth/                       Login, register, error pages
  checkout/                   Checkout, success, cancelled
  orders/                     User's order history
  products/                   Catalog and product detail pages
  layout.tsx                  Root layout
  page.tsx                    Home page

components/                   React components
  admin/                      Admin-only components
  cart/                       Cart sidebar
  layout/                     Navbar, Footer
  product/                    Product card, filter panel, add-to-cart button
  ui/                         Reusable Button, Input, Badge, LoadingSpinner

lib/
  actions/                    Server Actions (controllers)
  repositories/               Repository classes
  services/                   Service classes
  validators/                 Zod schemas
  auth.ts / auth.config.ts    NextAuth.js configuration
  database.ts                 DatabaseContext singleton
  types.ts                    Shared TypeScript types

prisma/
  schema.prisma               Database schema
  seed.ts                     Seed script (12 products + 2 test users)
  migrations/                 SQL migrations

store/                        Redux store and cart slice
proxy.ts                      Edge-runtime middleware (route protection)
docker-compose.yml            PostgreSQL container
```

## Local Setup

### Prerequisites

- Node.js 20 or newer
- Docker Desktop (for PostgreSQL)
- A Stripe test account
- (Optional) A Google OAuth client for social login

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root with the following:

```dotenv
DATABASE_URL="postgresql://techstore_user:techstore_password@localhost:5432/techstore_db"

NEXTAUTH_SECRET="generate-a-32-character-random-string"
NEXTAUTH_URL="http://localhost:3000"

AUTH_GOOGLE_ID="your-google-client-id"
AUTH_GOOGLE_SECRET="your-google-client-secret"

STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Start PostgreSQL

```bash
npm run docker:up
```

### 4. Apply migrations and seed the database

```bash
npm run db:migrate
npm run db:seed
```

The seed creates 12 sample products and two test accounts:

- Admin: `admin@techstore.com` / `Admin123!`
- User: `user@techstore.com` / `User123!`

### 5. Start the development server

```bash
npm run dev
```

The app runs at [http://localhost:3000](http://localhost:3000).

### 6. (Optional) Forward Stripe webhooks for local testing

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Use Stripe's test card `4242 4242 4242 4242` with any future expiry and any 3-digit CVC.

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Regenerate the Prisma client |
| `npm run db:migrate` | Apply migrations in development |
| `npm run db:push` | Push schema changes without a migration |
| `npm run db:seed` | Seed the database with sample data |
| `npm run db:studio` | Open Prisma Studio (database GUI) |
| `npm run docker:up` | Start the PostgreSQL container |
| `npm run docker:down` | Stop the PostgreSQL container |

## Security Notes

- Passwords are hashed with bcrypt (12 rounds) and never returned to clients — order queries explicitly select only safe user columns.
- Stripe checkout uses server-side price lookup, so a malicious client cannot manipulate prices in transit.
- Stock decrement and order creation run inside a single Prisma transaction with a conditional `updateMany WHERE stock >= quantity`, eliminating the race condition that would otherwise allow overselling.
- The `stripeSessionId` column has a unique constraint, preventing duplicate orders if the webhook and the success-page client both race to fulfil the same payment.
- The login page sanitises `callbackUrl` to reject off-domain redirects.
