# Board Game Festival CRM

Web application built by a team of three 4th-year software engineering students at Polytech Montpellier. It helps a board game association manage its festivals, pricing zones, floor plan zones, exhibitors, bookings, game catalog, and billing in one place.

The project is still in progress. The PostgreSQL schema (27 tables) and the core authentication and festival management modules are implemented and tested, while the exhibitor, booking, and billing screens are being added next.

## Stack

- Frontend built with Angular 22, TypeScript, signals, and Vitest
- Backend built with Node.js, Express 5, TypeScript, Zod, and PostgreSQL
- Authentication using Argon2id password hashing, JWT access tokens, and rotating refresh tokens stored in HttpOnly cookies
- Deployment with Docker Compose, Nginx reverse proxy, and GitLab CI

## Implemented so far

- Login, logout, session refresh with token family reuse detection, and a 5-level role hierarchy plus a treasurer flag
- Full CRUD for festivals, pricing zones, and floor plan zones, with table allocation checks against the parent pricing zone
- Public festival pages and role-guarded management views
- Backend integration tests with Vitest and Supertest, plus Angular unit tests
- Initial PostgreSQL migration covering the full domain (festivals, zones, publishers, exhibitors, workflow tracking, reservations, games, invoices, payments, and audit log)

## Project layout

```text
.
├── backend/              Express API, PostgreSQL migrations, and integration tests
├── frontend/             Angular app, Nginx config, and unit tests
├── docs/                 Initial technical architecture document (in French)
├── docker-compose.yml    Multi-container setup (Postgres, API, Nginx)
└── .gitlab-ci.yml        CI/CD pipeline used on the school GitLab
```

## Running with Docker

Copy `.env.example` to `.env` at the root and set your own password and JWT secret, then start the containers.

```bash
cp .env.example .env
docker compose up --build
```

The app is served by Nginx on `http://localhost:8080`, which proxies `/api/v1` requests to the backend. Database migrations run automatically when the API starts.

## Running locally without Docker

Requires Node.js 22 and a running PostgreSQL 16 database.

Start the backend after copying `backend/.env.example` to `backend/.env` and filling in your database credentials and JWT secret.

```bash
cd backend
cp .env.example .env
npm ci
npm run dev
```

Start the frontend in another terminal.

```bash
cd frontend
npm ci
npm start
```

The Angular dev server runs on `http://localhost:4200` and forwards `/api` requests to port 3000 via `proxy.conf.json`.

## Running tests

Backend tests require a reachable PostgreSQL test database configured through environment variables (`DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`).

```bash
cd backend
npm test
```

Frontend unit tests can be run with Vitest.

```bash
cd frontend
npm test -- --no-watch
```

## Context and my role

This is a 3-person academic project at Polytech Montpellier. I worked on the relational database design, the authentication and security layer (Argon2id, rotating refresh tokens, role-based access control), automated backend and frontend tests, and the Docker, Nginx, and CI/CD setup.
