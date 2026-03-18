# AI Decision Platform

## Overview

The AI Decision Platform is an intelligent recommendation engine that helps individuals and teams discover and select the right AI tools for any given task. Users describe what they want to accomplish in plain language, and the platform parses their intent, maps it to relevant tool categories, and returns a ranked, personalized shortlist of AI tools — complete with step-by-step workflow templates, comparison data, and integration guidance.

Whether you are a designer prototyping a mobile app, a marketer automating email campaigns, or a developer building an API backend, the platform surfaces the best-fit tools from a curated catalog of 30+ verified AI tools across 10 categories, saving hours of research and evaluation time.

---

## Quick Start

```bash
# 1. Start infrastructure (PostgreSQL, Redis, Typesense)
docker-compose up -d

# 2. Install backend dependencies
cd backend && npm install

# 3. Run migrations and seed the database
psql postgresql://postgres:postgres@localhost:5432/ai_platform < src/database/migrations/001_initial.sql
npm run seed

# 4. (Optional) Compute initial ranking scores
npx ts-node -r tsconfig-paths/register src/database/seeds/compute-scores.ts

# 5. Start the backend in development mode
npm run start:dev

# 6. In a new terminal — install frontend dependencies
cd ../frontend && npm install

# 7. Start the frontend
npm run dev
```

Once running:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001/api/v1
- API Docs (Swagger): http://localhost:3001/api/docs

---

## Architecture

| Layer      | Technology          | Port |
|------------|---------------------|------|
| Frontend   | Next.js 14 (App Router) | 3000 |
| Backend    | NestJS 10           | 3001 |
| Database   | PostgreSQL 16       | 5432 |
| Cache      | Redis 7             | 6379 |
| Search     | Typesense           | 8108 |

```
┌────────────┐      HTTP/REST      ┌──────────────┐
│  Next.js   │ ─────────────────►  │   NestJS     │
│  Frontend  │                     │   Backend    │
└────────────┘                     └──────┬───────┘
                                          │
                    ┌─────────────────────┼─────────────────────┐
                    ▼                     ▼                     ▼
             ┌────────────┐       ┌────────────┐       ┌─────────────┐
             │ PostgreSQL │       │   Redis    │       │  Typesense  │
             │  (primary) │       │  (cache)   │       │  (search)   │
             └────────────┘       └────────────┘       └─────────────┘
```

---

## API Documentation

**Base URL:** `http://localhost:3001/api/v1`

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/auth/register` | Register a new user |
| `POST` | `/auth/login` | Login and receive JWT tokens |
| `POST` | `/auth/refresh` | Refresh access token |
| `GET`  | `/auth/google` | Initiate Google OAuth flow |
| `POST` | `/auth/logout` | Invalidate refresh token |

**Example — Login:**
```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@aiplatform.com","password":"Admin123!"}'
```

### Tool Recommendations

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/recommendations` | Get tool recommendations for a task |
| `GET`  | `/recommendations/history` | User's recommendation history |

**Example — Get Recommendations:**
```bash
curl -X POST http://localhost:3001/api/v1/recommendations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"task":"I want to design a mobile app UI","budget":"freemium"}'
```

### AI Tools

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/tools` | List all tools (paginated, filterable) |
| `GET`  | `/tools/:id` | Get tool details |
| `GET`  | `/tools/search?q=` | Full-text search via Typesense |
| `POST` | `/tools/:id/review` | Submit a tool review |
| `GET`  | `/tools/:id/reviews` | Get reviews for a tool |
| `POST` | `/tools/:id/save` | Save tool to user collection |

**Example — Search Tools:**
```bash
curl "http://localhost:3001/api/v1/tools/search?q=design&category=design&pricing=freemium"
```

### Categories

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/categories` | List all categories |
| `GET`  | `/categories/:slug/tools` | Tools in a category |

### Workflow Templates

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/workflows` | List all workflow templates |
| `GET`  | `/workflows/:id` | Get workflow with step-by-step tool recommendations |
| `POST` | `/workflows/match` | Find matching workflow for a task description |

### User

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/users/me` | Get current user profile |
| `PATCH`| `/users/me` | Update profile |
| `GET`  | `/users/me/saved-tools` | User's saved tools |
| `GET`  | `/users/me/comparisons` | User's tool comparisons |

### Admin

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/admin/tools` | Create a new tool listing |
| `PATCH`| `/admin/tools/:id` | Update tool listing |
| `DELETE`| `/admin/tools/:id` | Remove a tool |
| `GET`  | `/admin/analytics` | Platform usage analytics |

---

## Environment Variables

Copy `.env.example` to `.env` and update values as needed:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

See `.env.example` for all required variables. Key variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/ai_platform` |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |
| `JWT_SECRET` | Secret for signing JWT tokens | — |
| `TYPESENSE_API_KEY` | Typesense admin API key | `xyz` |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | — |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | — |

---

## Database Seed

The seed script populates the database with:
- 10 tool categories
- 30 verified AI tools
- 15 tool tags
- 30 task keywords (for NLP intent mapping)
- 10 workflow templates with step-by-step tool recommendations
- 1 admin user

To run the seed:
```bash
cd backend
npm run seed
```

The seed is idempotent — it uses `ON CONFLICT DO NOTHING` so it is safe to run multiple times.

---

## Default Admin

Use these credentials to access the admin panel after seeding:

- **Email:** admin@aiplatform.com
- **Password:** Admin123!

---

## Project Structure

```
ai_app_vc/
├── backend/                    # NestJS backend
│   └── src/
│       ├── modules/
│       │   ├── auth/           # Authentication (JWT, Google OAuth)
│       │   ├── tools/          # AI tool catalog
│       │   ├── recommendations/# Recommendation engine
│       │   ├── workflows/      # Workflow templates
│       │   ├── categories/     # Tool categories
│       │   └── users/          # User management
│       ├── common/             # Guards, decorators, filters
│       └── database/
│           ├── migrations/     # SQL migration files
│           └── seeds/          # Seed and score scripts
├── frontend/                   # Next.js frontend
│   └── src/
│       ├── app/                # App Router pages
│       ├── components/         # React components
│       └── lib/                # API client, utilities
└── docker-compose.yml          # Infrastructure services
```

---

## Development

### Running Tests
```bash
cd backend && npm run test
cd backend && npm run test:e2e
```

### Building for Production
```bash
cd backend && npm run build
cd frontend && npm run build
```

### Recomputing Tool Scores
```bash
cd backend
npx ts-node -r tsconfig-paths/register src/database/seeds/compute-scores.ts
```
