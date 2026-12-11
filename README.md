# 🎫 TicketBook — Event Ticket Booking System

A full-stack Event Ticket Booking System built with **Node.js (Express) + JavaScript + MongoDB** for the backend and **React + Vite + Tailwind CSS** for the frontend. Developed as a TDD kata with JWT authentication, role-based access control, seat inventory management, and booking cancellation.

## 📋 Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [API Endpoints](#api-endpoints)
- [Business Rules](#business-rules)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [Running the Tests](#running-the-tests)
- [Test Report](#test-report)
- [Screenshots](#screenshots)
- [My AI Usage](#my-ai-usage)
- [License](#license)

## ✨ Features

### Authentication
- User registration (`POST /api/auth/register`)
- User login (`POST /api/auth/login`) with JWT token
- Protected routes with JWT middleware
- Role-based access (`user` vs `admin`)

### Events (Public read / Admin write)
- View all upcoming events (`GET /api/events`)
- Search & filter by name, venue, category, date range, price range
- Get a single event (`GET /api/events/:id`)
- Create event (Admin only, `POST /api/events`)
- Update event (Admin only, `PUT /api/events/:id`)
- Delete event (Admin only, `DELETE /api/events/:id`)
- Add seats to an event (Admin only, `POST /api/events/:id/add-seats`)

### Bookings (Authenticated users)
- Book tickets (`POST /api/events/:id/book`) — seats decrease atomically
- View my bookings (`GET /api/bookings/me`)
- Cancel a booking (`POST /api/bookings/:id/cancel`) — only before event starts, returns seats

### Frontend (SPA)
- Registration & login forms
- Homepage with all upcoming events + search/filter
- Book ticket form with quantity selector (disabled when sold out/past)
- My Bookings page with Cancel button on cancellable bookings
- Admin dashboard to add/update/delete events and add seats
- Responsive design with Tailwind CSS

## 🛠 Tech Stack

**Backend**
- Node.js + Express (JavaScript)
- MongoDB (official `mongodb` driver)
- JWT (jsonwebtoken) for authentication
- bcryptjs for password hashing
- Jest + Supertest + mongodb-memory-server for testing

## 📡 API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register a user |
| POST | `/api/auth/login` | Public | Login & get JWT |
| GET | `/api/auth/me` | Auth | Current user |
| GET | `/api/events` | Public | List upcoming events (+ filters) |
| GET | `/api/events/:id` | Public | Get single event |
| POST | `/api/events` | Admin | Create event |
| PUT | `/api/events/:id` | Admin | Update event |
| DELETE | `/api/events/:id` | Admin | Delete event |
| POST | `/api/events/:id/add-seats` | Admin | Add seats |
| POST | `/api/events/:id/book` | Auth | Book tickets |
| GET | `/api/bookings/me` | Auth | My bookings |
| POST | `/api/bookings/:id/cancel` | Auth | Cancel booking |

Query filters for `GET /api/events`: `name`, `venue`, `category`, `minPrice`, `maxPrice`, `minDate`, `maxDate`, `page`, `limit`.

## 🧠 Business Rules

- **Unique event code:** Creating/updating an event with a duplicate `eventCode` returns `409 Conflict`.
- **Ticket count:** Must be a whole number ≥ 1 and ≤ seats available; otherwise `400` and seats do not change.
- **No past events:** Cannot book an event whose date/time has passed.
- **Booking record:** Stores user, event, ticket count, total price (price × tickets at booking time), booking timestamp, and status (`confirmed`/`cancelled`).
- **Cancellation:** Only the booking owner can cancel, only before the event starts. Marks `cancelled` and returns tickets to inventory. Cannot cancel twice.

## 📁 Project Structure

```
Ticket_Booking/
├── server/                 # Backend (Express + MongoDB)
│   ├── server.js           # App entry point
│   ├── .env                # Local dev config (gitignored)
│   ├── .env.example        # Template for required env vars
│   ├── package.json
│   ├── jest.config.js
│   ├── src/
│   │   ├── db/connection.js
│   │   ├── models/index.js
│   │   ├── utils/jwt.js
│   │   ├── services/
│   │   │   ├── authService.js
│   │   │   ├── eventService.js
│   │   │   └── bookingService.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── eventController.js
│   │   │   └── bookingController.js
│   │   ├── middleware/auth.js
│   │   └── routes/
│   │       ├── auth.js
│   │       ├── events.js
│   │       └── bookings.js
│   └── tests/
│       ├── helpers/dbHelper.js
│       ├── authService.test.js
│       ├── eventService.test.js
│       ├── bookingService.test.js
│       └── api.test.js
├── client/                 # Frontend (React + Vite + Tailwind)
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── package.json
│   ├── src/
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── App.jsx
│   │   ├── api/axios.js
│   │   ├── api/events.js
│   │   ├── context/AuthContext.jsx
│   │   ├── components/Navbar.jsx
│   │   ├── components/EventCard.jsx
│   │   ├── pages/Home.jsx
│   │   ├── pages/Login.jsx
│   │   ├── pages/Register.jsx
│   │   ├── pages/EventDetail.jsx
│   │   ├── pages/MyBookings.jsx
│   │   └── pages/Admin.jsx
│   └── dist/               # Production build
├── prompts/
│   └── AI_USAGE.md
├── .gitignore
└── README.md
```

## 🚀 Setup & Installation

### Prerequisites
- Node.js (v18+) and npm
- A MongoDB database (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd Ticket_Booking
```

### 2. Backend setup
```bash
cd server
npm install
cp .env.example .env
# Edit .env and set MONGODB_URI to your MongoDB connection string
npm start          # runs on http://localhost:5000
npm run dev        # runs with nodemon (auto-reload)
npm test           # run backend test suite
npm run test:coverage  # run tests with coverage report
```

### 3. Frontend setup
```bash
cd client
npm install
npm run dev        # runs on http://localhost:5173 (proxies /api to localhost:5000)
npm run build      # production build
```

### 4. Default admin account
On first startup, the server seeds an admin if none exists:
- Email: `admin@example.com`
- Password: `admin123`

Override via `ADMIN_EMAIL` / `ADMIN_PASSWORD` env vars.

## 🧪 Running the Tests

All backend tests use **Jest** with **mongodb-memory-server** (an in-memory MongoDB for testing only — no external DB required).

```bash
cd server
npm test
npm run test:coverage
```

### Test Report
```
Test Suites: 4 passed, 4 total
Tests:       58 passed, 58 total
Coverage (all files):
  Statements: 82.12%
  Branches:   63.20%
  Functions:  92.10%
  Lines:      83.33%
```

The test suite covers:
- **Auth service:** registration, duplicate email rejection, login, invalid credentials, get user by id, admin seeding
- **Event service:** create, duplicate code rejection, invalid category/price/seats, upcoming-only listing, name/venue/category/price/date filters, pagination, update, delete, add seats, atomic seat decrease/increase
- **Booking service:** create booking (seat reduction), over-booking rejection, ticket-count validation, past-event rejection, per-user bookings, cancellation (seat return), double-cancel rejection, other-user cancellation rejection, post-event cancellation rejection
- **API integration (Supertest):** register/login, duplicate email, event list, admin create/update/delete, duplicate event code, non-admin rejection, book tickets, add seats, my bookings, cancel booking, cancel twice

## 📷 Screenshots

*(Add screenshots here of: homepage with events, event detail/booking page, my bookings page, admin dashboard, login/register forms)*

## 🤖 My AI Usage

See [`prompts/AI_USAGE.md`](prompts/AI_USAGE.md) for a detailed description of which AI tools were used, how they were used, a reflection on their impact, and the AI co-author attribution policy.

## 📄 License

MIT

