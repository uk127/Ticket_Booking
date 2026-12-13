# 🎫 TicketBook — Event Ticket Booking System

A full-stack Event Ticket Booking System built with **Node.js (Express) + JavaScript + MongoDB** for the backend and **React + Vite + Tailwind CSS** for the frontend. The system supports user registration/login with JWT authentication, role-based access control (user/admin), event discovery with search and filtering, ticket booking with atomic seat inventory, booking cancellation, and admin event management.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [Database Configuration](#database-configuration)
- [Authentication & Authorization](#authentication--authorization)
- [API Endpoints](#api-endpoints)
- [Business Rules](#business-rules)
- [Setup & Installation](#setup--installation)
- [Running the Tests](#running-the-tests)
- [Deployment](#deployment)
- [AI Usage During Development](#ai-usage-during-development)
- [License](#license)

## ✨ Features

### Authentication
- User registration with name, email, and password (`POST /api/auth/register`)
- User login with email and password, returns JWT token (`POST /api/auth/login`)
- Current user profile (`GET /api/auth/me`)
- Password hashing with bcryptjs
- JWT-based session management with configurable expiration

### Role-Based Access Control
- Two roles: `user` and `admin`
- Public routes: event listing, event details, registration, login
- Authenticated routes: book tickets, view my bookings, cancel bookings
- Admin-only routes: create/update/delete events, add seats

### Events (Public read / Admin write)
- View all upcoming events with pagination (`GET /api/events`)
- Search and filter by name, venue, category, date range, and price range
- Get a single event by ID (`GET /api/events/:id`)
- Create an event (Admin only, `POST /api/events`)
- Update an event (Admin only, `PUT /api/events/:id`)
- Delete an event (Admin only, `DELETE /api/events/:id`)
- Add seats to an existing event (Admin only, `POST /api/events/:id/add-seats`)
- Single image per event, hosted via Cloudinary

### Bookings (Authenticated users)
- Book tickets for an upcoming event (`POST /api/events/:id/book`)
- Atomic seat decrement on booking; seats are returned if booking fails
- Prevent booking more tickets than available seats
- Prevent booking for past events
- View my bookings with pagination (`GET /api/bookings/me`)
- Cancel a booking before the event starts; seats are returned to inventory (`POST /api/bookings/:id/cancel`)
- Prevent double cancellation

### Frontend (React SPA)
- Registration and login forms
- Homepage with upcoming events, search, category/price/date filters, and pagination
- Event detail page with ticket quantity selector and booking form
- My Bookings page to view and cancel upcoming reservations
- Admin dashboard to create, update, and delete events and add seats
- Responsive design with Tailwind CSS
- Protected routes with redirect to login when unauthenticated
## 📷 Screenshots
<img width="1902" height="908" alt="Screenshot 2026-12-13 213156" src="https://github.com/user-attachments/assets/dff3ae00-941b-4f06-a7e9-750b3646bfba" />
<img width="1898" height="911" alt="Screenshot 2026-12-13 213207" src="https://github.com/user-attachments/assets/ae048e69-c462-45a4-90fa-b1f4bd05fb26" />
<img width="1900" height="907" alt="Screenshot 2026-12-13 213342" src="https://github.com/user-attachments/assets/1a297a6e-f561-4688-a82e-9789f860d8c3" />
<img width="1891" height="902" alt="Screenshot 2026-12-13 213403" src="https://github.com/user-attachments/assets/7520b89f-12d4-4f7e-aeb6-a10ed214ef3c" />
<img width="1882" height="901" alt="Screenshot 2026-12-13 213421" src="https://github.com/user-attachments/assets/06c6827b-9b46-4e87-bb15-32613363b950" />
<img width="1913" height="883" alt="Screenshot 2026-12-13 213436" src="https://github.com/user-attachments/assets/33e1b37b-b053-4b32-965c-f3eee0e5d6f2" />

## 🛠 Tech Stack

**Backend**
- Node.js + Express (JavaScript)
- MongoDB (official `mongodb` driver)
- JWT (`jsonwebtoken`) for authentication
- bcryptjs for password hashing
- Cloudinary + multer for single-image event uploads
- Jest + Supertest + mongodb-memory-server for testing

**Frontend**
- React 18 + Vite
- Tailwind CSS
- React Router DOM for client-side routing
- axios for API calls
- clsx + tailwind-merge for conditional class styling

**Testing**
- Jest (backend unit and integration tests)
- Supertest (API integration tests against Express app)
- mongodb-memory-server (in-memory MongoDB for tests)

## 📡 API Endpoints

All backend routes are mounted under `/api`. The frontend Vite dev server proxies `/api` to `http://localhost:5000`.

### Authentication

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/auth/register` | Public | Register a new user (name, email, password). Duplicate email → `409`. |
| `POST` | `/api/auth/login` | Public | Authenticate user (email, password). Returns JWT token and user object. |
| `GET` | `/api/auth/me` | Auth | Return the current authenticated user's profile. |

### Events

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/events` | Public | List upcoming events. Supports query filters and pagination. |
| `GET` | `/api/events/:id` | Public | Get a single event by ID. |
| `POST` | `/api/events` | Admin | Create a new event. Requires unique `eventCode`, valid category, non-negative price, integer seats ≥ 0, valid date/time. |
| `PUT` | `/api/events/:id` | Admin | Update an existing event by ID. |
| `DELETE` | `/api/events/:id` | Admin | Delete an event by ID. |
| `POST` | `/api/events/:id/book` | Auth | Book tickets. Decrements seats atomically. Rejects past events or insufficient seats. |
| `POST` | `/api/events/:id/add-seats` | Admin | Add seats to an event. Requires whole number ≥ 1. |

### Image Upload

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/v2/event/upload-image` | Public (used by admin frontend) | Upload a single event image (JPEG/PNG/WebP, max 5 MB) to Cloudinary. Returns `imageUrl`. |

### Bookings

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/bookings/me` | Auth | List the authenticated user's bookings with pagination. Enriched with event details. |
| `POST` | `/api/bookings/:id/cancel` | Auth | Cancel a booking (owner only, before event starts). Returns seats to inventory. |

### Health

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/health` | Public | Health check returning `{ status: 'ok', time }`. |

**Query filters for `GET /api/events`:** `name`, `venue`, `category`, `minPrice`, `maxPrice`, `minDate`, `maxDate`, `page`, `limit`.

## 🧠 Business Rules

- **Unique event code:** Creating or updating an event with a duplicate `eventCode` returns `409 Conflict`.
- **Ticket count:** Must be a whole number ≥ 1 and ≤ seats available; otherwise `400` and seats do not change.
- **No past events:** Cannot book tickets for an event whose date/time has passed.
- **Booking record:** Stores user, event, ticket count, total price (price × tickets at booking time), booking timestamp, and status (`confirmed`/`cancelled`).
- **Cancellation:** Only the booking owner can cancel, only before the event starts. Marks `cancelled` and returns tickets to inventory. Cannot cancel twice.
- **Event image:** Single image per event only — no multiple image uploads or galleries.

## 📁 Project Structure

```
Ticket_Booking/
├── backend/                         # Backend (Express + MongoDB)
│   ├── server.js                    # App entry point
│   ├── .env                         # Local dev config (gitignored)
│   ├── .env.example                 # Template for required env vars
│   ├── package.json
│   ├── jest.config.js
│   ├── src/
│   │   ├── db/connection.js         # MongoDB connection helper
│   │   ├── models/index.js          # VALID_CATEGORIES, VALID_ROLES constants
│   │   ├── utils/
│   │   │   ├── jwt.js               # JWT sign/verify helpers
│   │   │   ├── errorHandler.js      # Custom Error class with statusCode
│   │   │   ├── catchAsyncErrors.js  # Async error wrapper middleware
│   │   │   └── cloudinary.js        # Cloudinary config + upload helper
│   │   ├── services/
│   │   │   ├── authService.js       # Register, login, get user, seed admin
│   │   │   ├── eventService.js      # Event CRUD, seats, date-time normalization
│   │   │   ├── bookingService.js    # Create, list, cancel bookings
│   │   ├── controllers/
│   │   │   ├── authController.js    # Register, login, me
│   │   │   ├── eventController.js   # Event CRUD
│   │   │   └── bookingController.js # Book, my bookings, cancel
│   │   ├── middleware/
│   │   │   ├── auth.js              # JWT auth + admin role middleware
│   │   │   └── upload.js            # Multer config (memory storage, 5 MB, image types)
│   │   └── routes/
│   │       ├── auth.js              # /api/auth routes
│   │       ├── events.js            # /api/events routes
│   │       ├── upload.js            # /api/v2/event/upload-image
│   │       └── bookings.js          # /api/bookings routes
│   └── tests/
│       ├── setup.js                 # Test DB connection setup/teardown
│       ├── helpers/dbHelper.js      # Test DB connect/disconnect
│       ├── authService.test.js
│       ├── eventService.test.js
│       ├── eventService1.test.js
│       ├── bookingService.test.js
│       ├── upload.test.js
│       ├── api.test.js              # Supertest API integration tests
│   ├── coverage/                    # Jest coverage output (gitignored)
│   └── node_modules/
├── frontend/                        # Frontend (React + Vite + Tailwind)
│   ├── index.html
│   ├── vite.config.js               # Vite config (port 5173, /api proxy to :5000)
│   ├── package.json
│   ├── src/
│   │   ├── main.jsx                 # React entry point
│   │   ├── App.jsx                  # Routing + AuthProvider
│   │   ├── index.css                # Tailwind directives + base styles
│   │   ├── api/axios.js             # Axios instance with auth interceptor
│   │   ├── api/events.js            # All frontend API functions
│   │   ├── context/AuthContext.jsx  # Auth state + login/logout
│   │   ├── components/
│   │   │   ├── Navbar.jsx           # Navigation with auth-aware links
│   │   │   └── EventCard.jsx        # Event listing card
│   │   ├── pages/
│   │   │   ├── Home.jsx             # Event listing + search/filter/pagination
│   │   │   ├── Login.jsx            # Login form
│   │   │   ├── Register.jsx         # Registration form
│   │   │   ├── EventDetail.jsx      # Event detail + booking form
│   │   │   ├── MyBookings.jsx       # View + cancel bookings
│   │   │   └── Admin.jsx            # Admin dashboard
│   │   └── utils/
│   │       └── eventTheme.js        # Category styles, date/time formatters
│   ├── dist/                        # Production build (gitignored)
│   └── node_modules/
├── prompts/
│   └── AI_USAGE.md                  # AI usage during development
├── .gitignore
└── README.md
```

## 🔐 Environment Variables

Create `backend/.env` from `backend/.env.example`. All values below use placeholders — **never commit real secrets**.

| Variable | Description | Example Placeholder |
|----------|-------------|---------------------|
| `PORT` | Backend server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:<port>/ticket_booking` (Local) / MongoDB Atlas connection string (Cloud) |
| `DB_NAME` | Database name | `ticket_booking` |
| `JWT_SECRET` | Secret for signing JWT tokens | `replace-with-a-strong-secret` |
| `JWT_EXPIRES_IN` | JWT token expiration | `7d` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `your-cloud-name` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `your-api-key` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `your-api-secret` |
| `ADMIN_EMAIL` | Seed admin email (first startup) | `admin@example.com` |
| `ADMIN_PASSWORD` | Seed admin password (first startup) | `admin123` |

The frontend reads `VITE_BACKEND_URL` from `frontend/.env` if needed (defaults to empty, using the Vite `/api` proxy to `http://localhost:5000` in development).

## 🗄️ Database Configuration

The backend uses the official MongoDB Node.js driver (`mongodb`). Connection is managed in `backend/src/db/connection.js`:

- `connectDB(uri, dbName, options)` — creates a `MongoClient`, connects, and stores the database handle
- `getDB()` — returns the connected database instance (throws if not connected)
- `closeDB()` — closes the MongoDB client connection

**Collections:**
- `users` — user accounts (name, email, hashed password, role, createdAt)
- `events` — event documents (eventCode, name, venue, category, dateTime, price, seatsAvailable, imageUrl, createdAt, updatedAt)
- `bookings` — booking records (userId, eventId, tickets, totalPrice, bookedAt, status)

**Valid event categories:** `concert`, `conference`, `sports`, `theatre`  
**Valid user roles:** `user`, `admin`

On first server startup, `seedAdminIfMissing()` creates an admin account if none exists, using `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables (defaults: `admin@example.com` / `admin123`).

## 🔑 Authentication & Authorization

- JWT tokens are issued on successful registration/login and returned in the response body.
- The frontend stores the token and user object in `localStorage` and attaches the token as a `Bearer` header via an Axios request interceptor (`frontend/src/api/axios.js`).
- The backend `auth` middleware verifies the JWT and attaches `req.user` (`userId`, `email`, `role`).
- The `admin` middleware additionally requires `req.user.role === 'admin'`, returning `403` otherwise.
- A 401 response from the backend causes the frontend to clear stored auth and redirect to `/login`.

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
cd backend
npm install
cp .env.example .env
# Edit .env and set MONGODB_URI, CLOUDINARY_*, etc.
npm start          # runs on http://localhost:5000
npm run dev        # runs with nodemon (auto-reload)
npm test           # run backend test suite
npm run test:coverage  # run tests with coverage report
```

### 3. Frontend setup
```bash
cd frontend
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

All backend tests use **Jest** with **mongodb-memory-server** (an in-memory MongoDB for testing only — no external database required).

```bash
cd backend
npm test
npm run test:coverage
```

Test results (latest): all backend tests passing.

The test suite covers:
- **Auth service:** registration, duplicate email rejection, login, invalid credentials, get user by ID, admin seeding
- **Event service:** create, duplicate code rejection, invalid category/price/seats, upcoming-only listing, name/venue/category/price/date filters, pagination, update, delete, add seats, atomic seat decrease/increase
- **Booking service:** create booking (seat reduction), over-booking rejection, ticket-count validation, past-event rejection, per-user bookings, cancellation (seat return), double-cancel rejection, other-user cancellation rejection, post-event cancellation rejection
- **API integration (Supertest):** register/login, duplicate email, event list, admin create/update/delete, duplicate event code, non-admin rejection, book tickets, add seats, my bookings, cancel booking, cancel twice

## 🚢 Deployment

### Backend
1. Set all environment variables in your hosting platform (see [Environment Variables](#environment-variables)).
2. Deploy the `backend/` directory (e.g., Node.js on Render, Railway, Fly.io, or a VPS).
3. Ensure MongoDB is accessible (MongoDB Atlas or self-hosted).
4. Ensure Cloudinary credentials are configured for image uploads.
5. Start the server: `npm start` (or `node server.js`).

### Frontend
1. Build the production bundle: `npm run build` (outputs to `frontend/dist/`).
2. Deploy the `dist/` contents to a static host (Vercel, Netlify, GitHub Pages, etc.).
3. Configure the API base URL to point to your deployed backend.
4. In development, Vite proxies `/api` to `http://localhost:5000` via `frontend/vite.config.js`.

## 🤖 AI Usage During Development

See [`prompts/AI_USAGE.md`](prompts/AI_USAGE.md) for details on how AI tools were used during development, including scaffolding, implementation, test writing, debugging, and documentation.

## 📄 License

MIT

