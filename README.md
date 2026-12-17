# CampusConnect — Smart College Event and Engagement Platform

**Tagline:** *Discover. Connect. Participate.*

CampusConnect is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application built to centralize college event discovery, registrations, conflict-free student scheduling, live seat availability tracking, and gamified participation through a digital Campus Event Passport.

---

## Table of Contents

1. [Problem Statement](#problem-statement)
2. [Objectives](#objectives)
3. [Main Features](#main-features)
4. [Distinguishing Unique Features](#distinguishing-unique-features)
5. [Technology Stack](#technology-stack)
6. [System Architecture](#system-architecture)
7. [Folder Structure](#folder-structure)
8. [Database Models](#database-models)
9. [API Endpoint Documentation & Postman Examples](#api-endpoint-documentation--postman-examples)
10. [Installation & Setup (VS Code)](#installation--setup-vs-code)
11. [Demo Login Credentials](#demo-login-credentials)
12. [Testing Instructions](#testing-instructions)
13. [Known Limitations & Future Scope](#known-limitations--future-scope)

---

## Problem Statement

College event announcements are typically scattered across WhatsApp groups, physical notice boards, emails, and social media pages. Because of this fragmentation:
- Students miss deadlines or events aligned with their academic and creative interests.
- Students accidentally register for overlapping sessions without realizing the time conflict.
- Organizers rely on manual spreadsheets, leading to overbooking, disorganized participant lists, and inaccurate attendance logs.

## Objectives

- Provide one centralized, searchable portal for all college events.
- Prevent schedule overlaps automatically before confirming registrations.
- Enforce live capacity limits and prevent overbooking on the backend.
- Reward verified attendance with points, levels, and achievement badges.
- Empower administrators/club coordinators with clean event and attendance management tools.

---

## Main Features

- **Public Discovery:** Homepage with live backend statistics, featured events, category explorer, chronological upcoming feed, and About page.
- **Event Discovery & Filtering:** Search by title, description, category, or venue; filter by category, timeframe, and seat availability; sort by upcoming, newest, available seats, or name.
- **Role-Based Authentication:** Student signup/login and protected Admin routes powered by `bcryptjs`, JWT, and HTTP-only cookies with CSRF header/origin checks.
- **Student Workspace:** Personalized Dashboard, My Events (Upcoming/Completed/Cancelled tabs), Saved Events (MongoDB-persisted bookmarks), Campus Event Passport, and Profile editor.
- **Admin Workspace:** Protected Organizer Dashboard with analytics, Manage Events table, Create/Edit Event forms, and Participant & Attendance Management.

## Distinguishing Unique Features

1. **Campus Event Passport:** Confirmed attendance awards category points (`Seminar: 10`, `Workshop/Cultural/Sports/Creative Arts/Career: 20`, `Club Activity: 10`, `Technical: 30`, `Hackathon: 50`), progresses students across 5 ranks (`Beginner` -> `Campus Champion`), and unlocks 6 automatic badges (`First Step`, `Tech Enthusiast`, `Creative Star`, `Workshop Warrior`, `All-Rounder`, `Hackathon Hero`).
2. **Event Clash Detector:** Uses strict interval overlap (`newStart < existingEnd && newEnd > existingStart`) while ignoring exact boundary touches and cancelled items. Displays a custom modal warning allowing cancellation or explicit acknowledgement, and enforces the check on the backend too.
3. **Interest-Based Recommendations:** Maps student interests (`Technology`, `Coding`, `Sports`, `Music`, `Dance`, `Photography`, `Entrepreneurship`, `Creative arts`, `Career development`) to event categories using clean JavaScript filtering.
4. **Live Seat Availability Tracker:** Displays remaining seats, occupancy progress bars, and dynamic status chips (`Seats Available`, `Filling Fast`, `Almost Full`, `Sold Out`, `Registration Closed`) backed by atomic MongoDB `$inc` seat reservation.
5. **Personalized Student Dashboard:** Aggregates upcoming schedules, recent registrations, interest-matched recommendations, and unlocked achievements from live database queries.

---

## Technology Stack

- **Frontend:** HTML5, CSS3 (Plain CSS with CSS Variables, Flexbox, Grid, Media Queries), JavaScript ES6+, React 18, Vite, React Router DOM 6, Fetch API
- **Backend:** Node.js, Express.js, RESTful APIs
- **Database:** MongoDB, Mongoose
- **Auth & Security:** `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `cors`, `dotenv`

---

## System Architecture

```text
[React + Vite Frontend]  <-- Fetch API (JSON + HTTP-only Cookie) -->  [Express.js REST API]  <-- Mongoose ODM -->  [MongoDB]
```

1. The **React SPA** renders UI components, manages client-side routing (`react-router-dom`), validates forms, and communicates via `frontend/src/services/api.js`.
2. The **Express API** authenticates JWT cookies/headers (`authMiddleware.js`), enforces role checks (`requireAdmin`), validates inputs, runs clash & seat-reservation logic, and queries MongoDB.
3. **MongoDB** persists `User`, `Event`, and `Registration` documents with schema validation and indexes.

---

## Folder Structure

```text
CampusConnect/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/seedData.js
│   ├── tests/coreLogic.test.js
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/images/
│   ├── src/
│   │   ├── components/
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   ├── services/api.js
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tests/utils.test.js
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── docs/ESE_EXAM_GUIDE.md
├── .gitignore
└── README.md
```

---

## Database Models

### 1. User (`users`)
- `name`, `email` (unique), `passwordHash` (`select: false`), `rollNumber`, `course`, `branch`, `year`, `role` (`student` | `admin`), `interests` (`[String]`), `savedEvents` (`[ObjectId -> Event]`), `points` (`Number`), timestamps.

### 2. Event (`events`)
- `title`, `shortDescription`, `description`, `category`, `image`, `startTime`, `endTime`, `venue`, `organizerName`, `organizerContact`, `organizerId` (`ObjectId -> User`), `eligibility`, `maxParticipants`, `registeredCount`, `registrationDeadline`, `featured`, `status` (`published` | `cancelled` | `completed` | `draft`), timestamps.

### 3. Registration (`registrations`)
- `userId` (`ObjectId -> User`), `eventId` (`ObjectId -> Event`), `registrationDate`, `registrationStatus` (`registered` | `cancelled`), `attendanceStatus` (`pending` | `present` | `absent`), `pointsAwarded`, timestamps.
- Compound unique index on `{ userId: 1, eventId: 1 }`.

---

## API Endpoint Documentation & Postman Examples

### Authentication
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a student account |
| POST | `/api/auth/login` | Public | Login & receive HTTP-only JWT cookie + token |
| POST | `/api/auth/logout` | Public | Clear authentication cookie |
| GET | `/api/auth/me` | Protected | Fetch currently logged-in user |

### Events & Public Stats
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/stats` | Public | Homepage statistics |
| GET | `/api/events` | Public | List/search/filter/sort events |
| GET | `/api/events/:id` | Public (optionalAuth) | Event details + related events |
| POST | `/api/events` | Admin | Create new event |
| PUT | `/api/events/:id` | Admin | Update event (validates capacity >= active count) |
| PATCH | `/api/events/:id/status` | Admin | Update event status |
| DELETE | `/api/events/:id` | Admin | Deletes unused events or cancels events with history |

### Registrations & Clash Detection
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/registrations/check-clash` | Protected | Check schedule overlaps for `{ eventId }` |
| POST | `/api/registrations` | Protected | Register `{ eventId, acknowledgeClash }` |
| GET | `/api/registrations/me` | Protected | Student's registrations |
| GET | `/api/registrations/:id` | Protected | Single registration details |
| PATCH | `/api/registrations/:id/cancel` | Protected | Cancel registration & release seat |

### User, Passport & Bookmarks
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/users/me` | Protected | Get user profile |
| PUT | `/api/users/me` | Protected | Update permitted profile fields & interests |
| GET | `/api/users/me/passport` | Protected | Get points, level, badges & attendance history |
| GET | `/api/users/me/recommendations` | Protected | Interest-matched upcoming events |
| GET | `/api/users/me/saved-events` | Protected | Get bookmarked events |
| POST | `/api/users/me/saved-events/:eventId` | Protected | Bookmark an event |
| DELETE | `/api/users/me/saved-events/:eventId` | Protected | Remove a bookmark |

### Admin Analytics & Attendance
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/admin/stats` | Admin | Admin dashboard stats & category counts |
| GET | `/api/admin/events` | Admin | All events including drafts/cancelled |
| GET | `/api/events/:id/participants` | Admin | Filterable participant list for an event |
| PATCH | `/api/registrations/:id/attendance` | Admin | Mark `present`/`absent`/`pending` & sync points |

### Postman Request Examples

1. **Login (`POST http://localhost:5000/api/auth/login`)**
   - Headers: `Content-Type: application/json`
   - Body (raw JSON):
     ```json
     {
       "email": "raghav@campusconnect.edu",
       "password": "Student@123"
     }
     ```
2. **Check Schedule Clash (`POST http://localhost:5000/api/registrations/check-clash`)**
   - Headers: `Content-Type: application/json`, `Authorization: Bearer <token>`
   - Body:
     ```json
     {
       "eventId": "<EVENT_OBJECT_ID>"
     }
     ```
3. **Register for Event (`POST http://localhost:5000/api/registrations`)**
   - Headers: `Content-Type: application/json`, `Authorization: Bearer <token>`
   - Body:
     ```json
     {
       "eventId": "<EVENT_OBJECT_ID>",
       "acknowledgeClash": false
     }
     ```
4. **Mark Attendance (`PATCH http://localhost:5000/api/registrations/<REG_ID>/attendance`)**
   - Headers: `Content-Type: application/json`, `Authorization: Bearer <ADMIN_TOKEN>`
   - Body:
     ```json
     {
       "attendanceStatus": "present"
     }
     ```

---

## Installation & Setup (VS Code)

### Prerequisites
- Node.js (v18 or higher) & npm
- MongoDB Community Server running locally on `mongodb://127.0.0.1:27017` **or** a free MongoDB Atlas connection string

### Step 1: Open Project in VS Code
Open the `campus_connect` folder in Visual Studio Code and open two integrated terminals (`Ctrl + Shift + ~`).

### Step 2: Configure Environment Variables
1. In `backend/`, copy `.env.example` to `.env`:
   ```powershell
   cd backend
   Copy-Item .env.example .env
   ```
2. Edit `backend/.env` and set your `MONGO_URI` and a strong `JWT_SECRET`.
3. In `frontend/`, copy `.env.example` to `.env`:
   ```powershell
   cd frontend
   Copy-Item .env.example .env
   ```

### Step 3: Install Dependencies
Terminal 1 (Backend):
```powershell
cd backend
npm install
```
Terminal 2 (Frontend):
```powershell
cd frontend
npm install
```

### Step 4: Seed Sample Database (19 Events + Demo Accounts)
Make sure MongoDB is running, then in Terminal 1:
```powershell
npm run seed
```

### Step 5: Start Backend & Frontend
Terminal 1 (Backend on port `5000`):
```powershell
npm run dev
```
Terminal 2 (Frontend on port `5173`):
```powershell
npm run dev
```
Open `http://localhost:5173` in your browser!

---

## Demo Login Credentials

> **Warning:** These credentials are strictly for **local ESE examination demonstrations** after running `npm run seed`. Never reuse them in production.

- **Administrator (Raghav):** `admin@campusconnect.edu` / `Admin@123`
- **Student (Raghav — MCA Year 2, Roll No: `202510116100176`, with Passport History):** `raghav@campusconnect.edu` / `Student@123`
- **Additional Seeded Students:** `priya.patel@campusconnect.edu`, `rohan.verma@campusconnect.edu`, `ananya.nair@campusconnect.edu`, `kabir.mehta@campusconnect.edu` (password: `Student@123`)

---

## Testing Instructions

Run automated unit tests and production build checks:

```powershell
# Backend unit tests (clash detector, passport points/badges, seat tracker, validators)
cd backend
npm test

# Frontend unit tests & production Vite build
cd frontend
npm test
npm run build
```

For end-to-end manual verification with MongoDB running:
1. Seed the DB (`npm run seed`).
2. Test `Battle of Bands` registration as Raghav (`raghav@campusconnect.edu`) — it overlaps `WebCraft — React Workshop` and triggers the **ClashWarning** modal.
3. Test `Entrepreneurship Bootcamp` — seeded with 4/5 seats taken (`1 seat left`), demonstrating `Almost Full` -> `Sold Out` transition.
4. Log in as Admin (`admin@campusconnect.edu`), mark a student `Present`, and verify the student's **Event Passport** updates points and badges automatically.

---

## Known Limitations & Future Scope

### Known Limitations
- Password reset via email/SMTP is not included (no paid/external mail service configured).
- Real-time updates refresh on route navigation or action completion rather than WebSockets.
- Local image posters are stored as static SVG assets or external URLs rather than binary file uploads.

### Future Scope
- QR-code check-in scanner for instant attendance confirmation at event entrances.
- Downloadable PDF participation certificates directly from the Campus Event Passport.
- Automated email/calendar (`.ics`) reminders for upcoming registered events.
- Department-level leaderboards and inter-club engagement analytics.

