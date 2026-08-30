# 31107130200696-EventPulse

Full-stack REST API backend for an event management platform.
Node.js · Express · MongoDB (Mongoose) · JWT · bcrypt · Socket.IO · Swagger · Postman.

## What's implemented (Tasks 1-7)

- **Task 1** — MVC structure, Mongoose models (User, Event, Category, Registration, Message) with relationships, seed script.
- **Task 2** — Register/Login, bcrypt password hashing, JWT auth, `protect` + `authorize(role)` middleware.
- **Task 3** — Events CRUD + filtering (category/city/date) + text search (`q`) + sorting + pagination.
- **Task 4** — Register/cancel for an event, capacity enforcement (atomic, race-safe), duplicate-registration prevention, attendees list, seat-status endpoint.
- **Task 5** — Socket.IO real-time announcements: admin-only broadcast, per-event rooms (`event_<id>`), persisted in DB, history endpoint.
- **Task 6** — express-validator on all write routes, central error-handling middleware with a unified response shape, Jest + Supertest test suite (in-memory MongoDB).
- **Task 7** — `/health` endpoint, Swagger UI at `/api-docs`, Postman collection (`docs/EventPulse.postman_collection.json`), `vercel.json` for deployment, Git with Conventional Commits.

## 1. Install & Run Locally

```bash
npm install
cp .env.example .env     # fill in MONGO_URI and JWT_SECRET
npm run seed              # populates sample data
npm run dev                # starts on http://localhost:5000
```

Seeded accounts (see console output after `npm run seed`):

| Role     | Email                 | Password     |
|----------|------------------------|--------------|
| admin    | admin@eventpulse.com   | Admin@123    |
| attendee | ahmed@example.com      | Attendee@123 |
| attendee | sara@example.com       | Attendee@123 |

## 2. Run Automated Tests

```bash
npm test
```

Uses `mongodb-memory-server` — no real database connection needed for tests.
Covers: auth (register/login/validation/duplicate email), events (CRUD/validation/filtering/pagination), registration (capacity enforcement, duplicate prevention, cancellation).

## 3. Explore the API

- Swagger UI: `http://localhost:5000/api-docs`
- Health check: `http://localhost:5000/health`
- Postman: import `docs/EventPulse.postman_collection.json`, set the `baseUrl` variable, then use the "Login" request and copy the returned token into the `token` collection variable.

## 4. Test Real-time Announcements (Socket.IO)

Quick manual test with a browser console or a small script:
```js
const socket = io('http://localhost:5000');
socket.emit('joinEvent', '<eventId>');
socket.on('announcement', (data) => console.log('New announcement:', data));
```
Then, as admin, call `POST /api/announcements` with `{ "eventId": "<eventId>", "message": "Hello!" }` and the joined socket receives it instantly.

## 5. Deploy

- **MongoDB**: create a free cluster on MongoDB Atlas, whitelist `0.0.0.0/0` (or Vercel's IPs), copy the connection string into `MONGO_URI`.
- **Vercel**: `vercel.json` is included. Push to GitHub, import the repo in Vercel, add `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN` as environment variables, deploy.
- Note: Vercel's serverless functions don't keep long-lived socket connections between invocations as reliably as a persistent Node server — Socket.IO will still work for the request/response + emit pattern used here, but for guaranteed persistent websockets in production consider a platform with a long-running process (Render/Railway/EC2) as an alternative to Vercel for the Socket.IO portion specifically.

## Project Structure (MVC)

```
config/       # DB connection
controllers/  # Route handler logic
models/       # Mongoose schemas
routes/       # Express route definitions
middleware/   # auth, validate, errorHandler
validators/   # express-validator rule sets
utils/        # asyncHandler, ApiError, generateToken, socket singleton
seed/         # Database seed script
docs/         # Swagger spec + Postman collection
tests/        # Jest + Supertest integration tests
```

## API Overview

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Private |
| GET | /api/categories | Public |
| POST | /api/categories | Admin |
| GET | /api/events | Public (filter/search/sort/paginate) |
| POST | /api/events | Admin |
| GET | /api/events/:id | Public |
| PATCH | /api/events/:id | Admin |
| DELETE | /api/events/:id | Admin |
| POST | /api/events/:id/register | Attendee |
| DELETE | /api/events/:id/register | Attendee |
| GET | /api/events/:id/attendees | Admin |
| GET | /api/events/:id/status | Public |
| GET | /api/events/:id/announcements | Private |
| POST | /api/announcements | Admin |
| GET | /health | Public |
| GET | /api-docs | Public (Swagger UI) |
