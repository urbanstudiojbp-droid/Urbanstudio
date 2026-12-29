# WARGO Studios (Vibrant Studio)

An editorial photography studio web application featuring a curated portfolio, patron reviews, session packages, and an interactive booking experience.

## Project Architecture

- **Web Frontend (`artifacts/wargo-studios`)**:
  - React 19 + TypeScript + Vite 7
  - Tailwind CSS v4 + Framer Motion
  - Lucide Icons, Radix UI primitives, Sonner toasts
  - Wouter for routing
  - TanStack React Query for data fetching
- **API Server (`artifacts/api-server`)**:
  - Node.js + Express 5
  - Pino logger
  - Drizzle ORM + PostgreSQL (`lib/db`)
  - Zod request/response validation (`lib/api-zod`)
- **Shared Libraries (`lib/`)**:
  - `api-client-react`: Auto-generated type-safe React Query hooks
  - `api-spec`: OpenAPI 3.0 specification & Orval codegen config
  - `api-zod`: Shared Zod schemas for contracts
  - `db`: Drizzle ORM schema and database connectivity
- **Component Sandbox (`artifacts/mockup-sandbox`)**:
  - Interactive design preview canvas

## Quick Start

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Start the Frontend Application
```bash
pnpm dev
# Or: pnpm dev:web
```
Runs at: [http://localhost:5173](http://localhost:5173) (or the port specified in `PORT`)

### 3. Start Both (Web + API Server)
```bash
pnpm start
# Or: ./run.sh
```
- **Web Frontend:** [http://localhost:5173](http://localhost:5173)
- **API Server:** [http://localhost:8080](http://localhost:8080)

### 4. Backstage Admin Access
- Access at: [http://localhost:5173/admin](http://localhost:5173/admin)
- **Studio Password:** `vibrantstudio2026`

### 5. Build and Typecheck
```bash
# Typecheck all packages:
pnpm run typecheck

# Build all packages:
pnpm run build
```

## Environment Variables

Copy `.env.example` to `.env` if you need custom ports or database credentials:
- `PORT`: Frontend port (default: 5173)
- `API_PORT`: API Server port (default: 8080)
- `API_URL`: Backend API URL to proxy (default: `http://localhost:8080`)
- `WARGO_ADMIN_PASSWORD`: Custom backstage passphrase (default: `vibrantstudio2026`)
- `DATABASE_URL`: PostgreSQL connection string (optional; defaults gracefully to in-memory store)
db pass :@gupta93UB*
