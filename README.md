# JU StudyBuddy

AI-assisted learning platform with two pathways: **Young Learners** and **Teens / University Students**.

## Architecture

This is a monorepo with three applications sharing **one** centralized backend:

```
study-buddy/
├── backend/     # Express + TypeScript + Prisma (port 4000, single source of truth)
├── frontend/    # Next.js user-facing app with RBAC (port 3000)
└── dashboard/   # Next.js admin-only dashboard (port 3001)
```

## Setup (All Three Apps)

1. **Clone and switch to `staging`**:
   ```bash
   git clone <repo-url>
   cd study-buddy
   git switch staging
   ```

2. **Install dependencies**:
   ```bash
   cd backend && npm ci
   cd ../frontend && npm ci
   cd ../dashboard && npm ci
   ```

3. **Configure environment files** (copy each `.env.example` to `.env` or `.env.local`):
   - `backend/.env` — set `PORT=4000`, `DATABASE_URL` (Neon PostgreSQL), `AUTH_SECRET` (16+ chars), `GEMINI_API_KEY` (optional if `AI_MOCK=true`), `GEMINI_MODEL=gemini-2.5-flash`, `AI_MOCK=true`, `CORS_ORIGINS=http://localhost:3000,http://localhost:3001`.
   - `frontend/.env.local` — set `NEXT_PUBLIC_API_URL=http://localhost:4000`, `NEXT_PUBLIC_DASHBOARD_URL=http://localhost:3001`.
   - `dashboard/.env.local` — set `NEXT_PUBLIC_API_URL=http://localhost:4000`, `NEXT_PUBLIC_FRONTEND_URL=http://localhost:3000`.

4. **Database setup (Neon PostgreSQL)**:
   - Create a free Neon database (or branch) at [neon.tech](https://neon.tech) and copy the pooled/direct connection string into `backend/.env` as `DATABASE_URL`.
   - Generate Prisma client, run migrations, and seed:
     ```bash
     cd backend
     npx prisma generate
     npx prisma migrate dev --name init
     npm run db:seed
     ```

5. **Start the dev servers**:
   ```bash
   # Terminal 1 (port 4000)
   cd backend && npm run dev

   # Terminal 2 (port 3000)
   cd frontend && npm run dev

   # Terminal 3 (port 3001)
   cd dashboard && npm run dev
   ```
   Verify the backend is running by visiting `http://localhost:4000/api/health`.

## Documentation & Workflow

- [API Contract](docs/api-contract.md)
- [Git Workflow & Collaboration Standard](docs/git-workflow.md)

### Branching Rules
- `staging` is the integration branch (default). Create feature branches from `staging`: `feat/<name>`.
- Open PRs into `staging`. Never branch from or PR into `main`.
- Only edit the folders you own; frozen files are managed by the Integrator.
