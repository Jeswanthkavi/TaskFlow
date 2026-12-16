# TaskFlow — Full-Stack Task Management Application

TaskFlow is a full-stack MERN (MongoDB, Express.js, React, Node.js) task management platform built for the **Frigga Cloud Software Developer Intern** assessment. It enables users to securely register, authenticate via HttpOnly JWT cookies, create and organize tasks with priorities and deadlines, filter and search their workload, and monitor productivity through a live statistics dashboard.

---

## A. Project Overview

### Problem Statement
Individuals and small teams often struggle to track tasks across priorities and deadlines without either overly complex enterprise tools or insecure, unvalidated prototypes. A practical task management system must enforce strict user-level data isolation, validate all inputs on both client and server, and surface real-time progress metrics.

### Project Objectives
- Provide secure user authentication using `bcryptjs` password hashing and `HttpOnly` JWT cookies with origin-based CSRF protection.
- Implement full task CRUD operations with strict ownership enforcement so users can only view, modify, or delete their own tasks.
- Support search, status/priority filtering, sorting, and pagination backed by MongoDB queries and indexes.
- Compute real-time dashboard statistics (total, completed, pending, in-progress, overdue, and completion rate) via MongoDB aggregation.
- Deliver a clean, responsive SaaS-style React + Tailwind CSS interface.

---

## B. Features

### Implemented Features
- **User Registration & Login:** Validated registration (name, email, password complexity) and login with duplicate-email prevention (`409 Conflict`) and safe credential error messages (`401 Unauthorized`).
- **Secure Cookie-Based Authentication:** JWTs issued in `HttpOnly`, `SameSite` cookies (`maxAge` synchronized with `JWT_EXPIRES_IN`), session persistence via `GET /api/auth/me`, and session clearing on `POST /api/auth/logout`.
- **Dashboard Statistics:** Live metrics from `GET /api/tasks/stats` showing Total Tasks, Completed Tasks, Pending (`todo`) Tasks, In-Progress Tasks, Overdue Tasks, completion percentage bar, and 5 most recent tasks.
- **Task Creation, Editing & Deletion:** Modal-based task form with field-level validation, duplicate-submission prevention, and confirmation dialog before deletion.
- **Task Status & Priority Management:** Support for statuses (`todo`, `in-progress`, `completed`) and priorities (`low`, `medium`, `high`), including inline status updates on task cards.
- **Search & Filtering:** 350ms debounced search across task `title` and `description`, plus status and priority filters.
- **Sorting & Pagination:** Sort by creation date, deadline, or title, with server-side pagination (`page`, `limit`, `totalPages`).
- **Upcoming Tasks View (`/upcoming`):** Chronological view of active tasks ordered by earliest deadline, with clear separation for tasks without deadlines.
- **Completed Tasks View (`/completed`):** Dedicated paginated view of completed tasks.
- **Account Settings View (`/settings`):** Displays authenticated user profile details from `AuthContext` and session logout.
- **Responsive Interface:** Collapsible desktop sidebar, slide-over mobile navigation drawer, and responsive card grids.

---

## C. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 6, JavaScript (ES Modules), Tailwind CSS v4 (`@tailwindcss/vite`), React Router 7, Axios, Lucide React |
| **Backend** | Node.js, Express.js 4, Mongoose 8, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `express-validator`, `cookie-parser`, `cors`, `dotenv` |
| **Database** | MongoDB Atlas |
| **Testing** | Node.js built-in test runner (`node --test`), `supertest` |
| **Development Tools** | Git & GitHub, VS Code, `nodemon`, Antigravity, Code0 |

---

## D. Architecture

TaskFlow uses a decoupled client-server architecture:
1. **React Frontend (`frontend/`):** Single-page application served by Vite (`http://localhost:5173`). Uses `AuthContext` to hydrate the current user on mount via `GET /api/auth/me` and Axios (`withCredentials: true`) so the browser automatically includes the `HttpOnly` JWT cookie without exposing tokens to `localStorage`.
2. **Express REST API (`backend/`):** Validates inputs with `express-validator`, verifies trusted `Origin` headers on state-changing requests (`POST`, `PUT`, `DELETE`), authenticates requests via `protect` middleware, and delegates errors to a centralized `errorHandler`.
3. **MongoDB Persistence:** `User` and `Task` Mongoose schemas enforce field constraints and compound indexes (`{ userId, createdAt }`, `{ userId, status, priority }`, `{ userId, deadline }`).
4. **Task Ownership & Authorization:** Every `/api/tasks` route requires authentication (`router.use(protect)`). Queries scope by `req.user._id`, client-supplied `userId` fields are ignored, and single-task operations (`GET/PUT/DELETE /api/tasks/:id`) verify `task.userId === req.user._id` (returning `403 Forbidden` otherwise).

```mermaid
flowchart LR
    User["User Browser\n(React + Vite :5173)"] -->|"Axios (withCredentials: true)\nHttpOnly JWT Cookie + Origin"| API["Express REST API\n(:5000)"]
    API -->|"verifyOrigin + CORS\nexpress-validator"| Auth["protect Middleware\n(JWT Verify)"]
    Auth -->|"Controllers\n(userId = req.user._id)"| DB[("MongoDB Atlas\nUsers & Tasks")]
```

---

## E. Folder Structure

```text
TaskFlow/
├── .env.example
├── .gitignore
├── README.md
├── docs/
│   ├── TaskFlow_Project_Documentation.pdf
│   └── screenshots/
│       ├── 01-login.png
│       ├── 02-register.png
│       ├── 03-dashboard.png
│       ├── 04-my-tasks.png
│       ├── 05-upcoming.png
│       ├── 06-completed.png
│       └── 07-settings.png
├── backend/
│   ├── package.json
│   ├── package-lock.json
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── taskController.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   ├── errorMiddleware.js
│   │   │   └── validateMiddleware.js
│   │   ├── models/
│   │   │   ├── Task.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   └── taskRoutes.js
│   │   └── utils/
│   │       ├── ApiError.js
│   │       └── generateToken.js
│   └── tests/
│       ├── auth.test.js
│       └── tasks.test.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── AuthLayout.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── layout/
        │   │   ├── AppLayout.jsx
        │   │   ├── Header.jsx
        │   │   ├── MobileNavigation.jsx
        │   │   ├── Sidebar.jsx
        │   │   └── navItems.js
        │   ├── tasks/
        │   │   ├── DeleteConfirmModal.jsx
        │   │   ├── PriorityBadge.jsx
        │   │   ├── SearchFilterBar.jsx
        │   │   ├── StatsCard.jsx
        │   │   ├── StatusBadge.jsx
        │   │   ├── TaskCard.jsx
        │   │   ├── TaskFormModal.jsx
        │   │   └── index.js
        │   └── ui/
        │       ├── Avatar.jsx
        │       ├── Badge.jsx
        │       ├── Button.jsx
        │       ├── Card.jsx
        │       ├── Dropdown.jsx
        │       ├── EmptyState.jsx
        │       ├── Input.jsx
        │       ├── LoadingSpinner.jsx
        │       ├── Modal.jsx
        │       ├── Skeleton.jsx
        │       └── index.js
        ├── context/
        │   └── AuthContext.jsx
        ├── hooks/
        │   └── useTaskActions.js
        ├── pages/
        │   ├── Completed.jsx
        │   ├── Dashboard.jsx
        │   ├── Login.jsx
        │   ├── MyTasks.jsx
        │   ├── PlaceholderPage.jsx
        │   ├── Register.jsx
        │   ├── Settings.jsx
        │   └── Upcoming.jsx
        └── services/
            ├── api.js
            ├── authService.js
            └── taskService.js
```

---

## F. Installation and Setup (Windows)

### 1. Prerequisites
- **Node.js** (v18+ recommended; tested on `v24.21.0`) and **npm**
- **Git**
- A **MongoDB Atlas** cluster (with your current public IP whitelisted in **Atlas Network Access**)

### 2. Clone Repository
```powershell
git clone https://github.com/Jeswanthkavi/TaskFlow.git
cd TaskFlow
```

### 3. Install Backend Dependencies
```powershell
cd backend
npm install
cd ..
```

### 4. Install Frontend Dependencies
```powershell
cd frontend
npm install
cd ..
```

### 5. Configure Environment Variables
1. Create a root `.env` file in `TaskFlow/` based on [`.env.example`](.env.example):
   - `MONGODB_URI` (or `MONGODB_CONNECTION_STRING`): MongoDB Atlas connection string
   - `Mongodb_database` (or `MONGODB_DATABASE`): Target database name (defaults to `taskflow` if omitted)
   - `PORT`: Backend port (default `5000`)
   - `NODE_ENV`: `development` or `production`
   - `JWT_SECRET`: Long random secret key for signing JWTs
   - `JWT_EXPIRES_IN`: Token & cookie lifetime (e.g., `7d`)
   - `CLIENT_URL`: Allowed frontend origin(s), e.g. `http://localhost:5173`
2. Create `frontend/.env` based on [`frontend/.env.example`](frontend/.env.example):
   - `VITE_API_BASE_URL=http://localhost:5000/api`

> **Security Note:** Never commit `.env` files or expose database credentials. Both `.env` and `frontend/.env` are ignored by `.gitignore`.

### 6. Start Backend
```powershell
cd backend
npm run dev
```
The API listens on `http://localhost:5000` (health check: `GET /api/health`).

### 7. Start Frontend
In a separate PowerShell terminal:
```powershell
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## G. API Documentation

Base URL: `http://localhost:5000/api`

All responses use a consistent JSON envelope:
- Success: `{ "success": true, "message"?: "...", "data": { ... } }`
- Error: `{ "success": false, "message": "...", "errors"?: [{ "field": "...", "message": "..." }] }`

> **Note:** State-changing requests (`POST`, `PUT`, `DELETE`) require an `Origin` header matching `CLIENT_URL`.

### Authentication Endpoints (`/api/auth`)

| Method | Endpoint | Auth | Validation / Notes |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | `name` (2–50 chars), `email` (valid email), `password` (min 8 chars, ≥1 letter & ≥1 number). Sets `HttpOnly` `token` cookie (`201`). Returns `409` on duplicate email. |
| `POST` | `/api/auth/login` | Public | `email`, `password`. Sets `HttpOnly` `token` cookie (`200`). Returns `401` on invalid credentials. |
| `GET` | `/api/auth/me` | Required | Returns authenticated user profile without `password` (`200`). |
| `POST` | `/api/auth/logout` | Public | Clears `token` cookie (`200`). |

**Example Register Request (`POST /api/auth/register`):**
```json
{
  "name": "Alex Johnson",
  "email": "alex@example.com",
  "password": "Password123"
}
```

### Task Endpoints (`/api/tasks`)

All `/api/tasks` endpoints require authentication (`401` if missing/invalid cookie).

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/tasks` | List authenticated user's tasks with search, filtering, sorting, and pagination. |
| `POST` | `/api/tasks` | Create a new task owned by `req.user._id` (`201`). |
| `GET` | `/api/tasks/stats` | Return aggregated statistics (`total`, `completed`, `pending`, `inProgress`, `overdue`, `completionRate`). |
| `GET` | `/api/tasks/:id` | Get a single task by ObjectId (`400` invalid ID, `403` not owner, `404` not found). |
| `PUT` | `/api/tasks/:id` | Update allowed fields (`title`, `description`, `status`, `priority`, `deadline`) on an owned task. |
| `DELETE` | `/api/tasks/:id` | Delete an owned task. |

**`GET /api/tasks` Query Parameters:**
- `search` (string, max 100 chars): Case-insensitive match on `title` and `description`
- `status`: `todo` | `in-progress` | `completed`
- `priority`: `low` | `medium` | `high`
- `sortBy`: `deadline` | `createdAt` | `updatedAt` | `priority` | `title`
- `order`: `asc` | `desc`
- `page` (int ≥ 1, default `1`), `limit` (int 1–100, default `10`)

**Task Validation Rules (`POST` / `PUT`):**
- `title`: required on create, non-empty string, max 100 chars
- `description`: optional string, max 1000 chars
- `status`: `todo` (default), `in-progress`, or `completed`
- `priority`: `low`, `medium` (default), or `high`
- `deadline`: optional ISO 8601 date or `null`

---

## H. Testing

### 1. Automated Backend Integration Tests
Command (from `backend/`):
```powershell
npm test
```
- **Result:** **25/25 passed** (`0 failed`, `0 cancelled`) against live MongoDB Atlas:
  - `tests/auth.test.js` (**13/13**): registration, duplicate email `409`, input validation `400`, invalid login `401`, unauthenticated/invalid token `401`, login & `/api/auth/me` session persistence, logout invalidation, JWT/cookie expiration parity (`3600`, `"3600"`, `"15m"`, `"2h"`, `"7d"`), and `Origin` header enforcement (`403` on missing/untrusted `Origin` for `POST`/`PUT`/`DELETE`).
  - `tests/tasks.test.js` (**12/12**): task creation & `userId` spoof protection, task listing, single-task retrieval, updates, unauthenticated `401` rejection, cross-user `403` ownership protection, invalid ObjectId `400`, invalid status/priority `400`, search/filter/deadline sort, pagination, stats aggregation, and deletion.

### 2. Frontend Production Build
Command (from `frontend/`):
```powershell
npm run build
```
- **Result:** **Passed** (`vite build` transformed 1705 modules cleanly into `frontend/dist/`).

### 3. API-Level CORS & Cookie Integration Check
- Verified live HTTP requests from `Origin: http://localhost:5173` against the Express backend (`http://localhost:5000/api`) for registration, `HttpOnly` cookie issuance, `/api/auth/me` session persistence, logout, invalid login `401`, and valid login `200`.

### 4. Headless Chrome Browser Verification & Screenshots
- Verified live browser rendering and end-to-end flows in headless Chrome (`1440×900`) against the running Vite frontend (`:5173`), Express backend (`:5000`), and MongoDB Atlas:
  - Visited `/login` and `/register`
  - Registered a user via the UI form (`HttpOnly` cookie session) and verified redirect to `/dashboard`
  - Created tasks via authenticated browser `fetch` and verified live rendering across `/dashboard`, `/tasks`, `/upcoming`, `/completed`, and `/settings`

---

## Screenshots

> - **PDF Documentation (with screenshots):** [`docs/TaskFlow_Project_Documentation.pdf`](docs/TaskFlow_Project_Documentation.pdf)
> - **Video Demonstration (Google Drive):** https://drive.google.com/file/d/1m6KGmYfr6aMBV0bzfiGdMczdEvya9sfF/view?usp=drivesdk

### Login & Registration
| Login Page | Registration Page |
| --- | --- |
| ![Login Page](docs/screenshots/01-login.png) | ![Registration Page](docs/screenshots/02-register.png) |

### Dashboard & My Tasks
| Dashboard | My Tasks |
| --- | --- |
| ![Dashboard](docs/screenshots/03-dashboard.png) | ![My Tasks](docs/screenshots/04-my-tasks.png) |

### Upcoming, Completed & Settings
| Upcoming Tasks | Completed Tasks |
| --- | --- |
| ![Upcoming Tasks](docs/screenshots/05-upcoming.png) | ![Completed Tasks](docs/screenshots/06-completed.png) |

| Account Settings |
| --- |
| ![Account Settings](docs/screenshots/07-settings.png) |

---

## I. Known Limitations

1. **Upcoming Page Fetch Limit:** `Upcoming.jsx` currently retrieves up to `limit=100` tasks sorted by deadline and separates tasks without deadlines client-side because `GET /api/tasks` does not have a dedicated `hasDeadline` or `excludeStatus` query filter.
2. **Header Placeholders:** The search input and notification bell in `Header.jsx` are UI placeholders; active task searching is provided via `SearchFilterBar` on `/tasks`.
3. **Priority Sorting:** Backend `sortBy=priority` sorts alphabetically (`high`, `low`, `medium`) rather than semantically; the frontend sort dropdown exposes `createdAt`, `deadline`, and `title`.

---

## J. AI-Assisted Development Experience

- **Antigravity-Assisted Implementation:** Used Antigravity across a structured 7-phase workflow (repository inspection, backend auth, backend tasks & stats, frontend auth foundation, reusable UI/layout system, frontend task/dashboard integration, and documentation), verifying each phase with tests and builds before proceeding.
- **Code0 Independent Reviews:** Three read-only review plans were recorded in [`.code0/tasks/`](.code0/tasks/):
  1. `6b22330ad7eb80308e134817` — Reviewed Phase 2 and Phase 3 backend implementation, Mongoose models, and integration test coverage.
  2. `6b22377164032c3550544237` — Conducted an independent read-only security and correctness review of the MERN backend, identifying two issues that were subsequently fixed and verified:
     - **JWT & Cookie Expiration Mismatch:** `getAuthCookieOptions()` previously hardcoded a 7-day `maxAge` instead of deriving it from `JWT_EXPIRES_IN`. Fixed via `parseExpiresInToMs()` matching `jsonwebtoken`'s exact `expiresIn` semantics (including numeric seconds vs duration strings).
     - **Missing `Origin` Header Bypass:** `verifyOrigin` previously allowed state-changing requests without an `Origin` header. Updated to reject missing or untrusted `Origin` headers with `403 Forbidden`, and updated `cors` origin rejection to return `403` instead of `500`.
  3. `6b227db27db42e8b2739e103` — Performed a full-stack end-to-end QA and security review plan inspecting backend architecture, frontend API wiring, protected routes, responsive UI states, and configuration hygiene (ensuring `.env` files remain excluded).
- **Developer Verification:** Independently verified MongoDB Atlas connectivity, ran the 25-test backend suite, verified `vite build`, and validated Git hygiene (ensuring `.env` files were never committed).

---

## K. Future Improvements

- Add backend query support for `hasDeadline` and `excludeStatus` so `/upcoming` can paginate server-side beyond 100 tasks.
- Wire the global `Header` search bar to navigate directly to `/tasks?search=...` and add real deadline reminder notifications.
- Add profile name update and password change endpoints (`PUT /api/auth/profile`, `PUT /api/auth/password`) with corresponding forms in `Settings.jsx`.
- Add automated frontend component and end-to-end browser tests (e.g., Vitest + React Testing Library / Playwright).
