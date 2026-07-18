# 0Relay

An open-source webhook delivery platform — think Svix or Hookdeck, self-hosted.

## Stack

| Layer | Technology |
|-------|------------|
| Runtime | Node.js 22, TypeScript |
| Backend | Express, Drizzle ORM, Zod |
| Database | PostgreSQL 16 + TimescaleDB |
| Queue | BullMQ + Redis 7 (ioredis) |
| Frontend | Next.js 15 (App Router), React 19, shadcn/ui, Recharts |

## Prerequisites

- Node.js ≥ 22
- Docker + Docker Compose
- npm ≥ 10

## Quick Start

```bash
# 1. Copy env files
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# 2. Start Postgres (TimescaleDB) and Redis
docker compose up -d

# 3. Install all dependencies
npm install

# 4. Generate the first Drizzle migration
npm run db:generate

# 5. Apply the migration
npm run db:migrate

# 6. Start the backend (http://localhost:3000)
npm run dev:backend

# 7. In another terminal, start the frontend (http://localhost:3001)
npm run dev:frontend
```

## Project Structure

```
0relay/
├── backend/          # Express API
│   └── src/
│       ├── config/   # Zod-validated env
│       ├── db/       # Drizzle schema + client
│       ├── queues/   # BullMQ connection
│       └── routes/   # Express routes
└── frontend/         # Next.js 15 dashboard
    └── app/
```

## TimescaleDB

`delivery_attempts` is designed to become a TimescaleDB **hypertable** (time-partitioned table). Once you've applied the initial migration and loaded some data, run this once in psql:

```sql
SELECT create_hypertable('delivery_attempts', 'attempted_at');
```

See `backend/src/db/schema.ts` for the full comment.

## Health Check

```bash
curl http://localhost:3000/health
# → { "status": "ok", "timestamp": "..." }
```
