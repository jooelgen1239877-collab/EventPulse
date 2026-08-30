# 31107130200696-EventPulse

Event management REST API — Node.js, Express, MongoDB, Mongoose, JWT, Socket.IO.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
   Fill in `MONGO_URI` (MongoDB Atlas connection string) and `JWT_SECRET`.
3. Seed the database with sample data:
   ```bash
   npm run seed
   ```
4. Run the server:
   ```bash
   npm run dev
   ```
   Server runs at `http://localhost:5000` by default.

## Project Structure (MVC)

```
config/       # DB connection, app-level config
controllers/  # Route handler logic (Task 2+)
models/       # Mongoose schemas: User, Event, Category, Registration, Message
routes/       # Express route definitions (Task 2+)
middleware/   # Auth, error handling, etc. (Task 2+)
validators/   # express-validator rule sets (Task 6)
seed/         # Database seed script
docs/         # Swagger/API documentation (Task 7)
```

## Models & Relationships

- **User** — `role`: `admin` | `attendee`
- **Category** — event categories
- **Event** — references `Category` (category) and `User` (organizer)
- **Registration** — references `User` (user) and `Event` (event), unique per (user, event) pair
- **Message** — references `Event` (event) and `User` (sender), used for announcements

## Seeded Accounts

| Role     | Email               | Password       |
|----------|---------------------|----------------|
| admin    | admin@eventpulse.com| Admin@123      |
| attendee | ahmed@example.com   | Attendee@123   |
| attendee | sara@example.com    | Attendee@123   |
