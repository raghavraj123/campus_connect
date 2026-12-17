# CampusConnect — ESE Examination Preparation Guide

This document contains everything required for the College Web Development End Semester Examination (ESE) report, viva voce, and live 5-minute demonstration.

---

## 1. Project Abstract

**CampusConnect — Smart College Event and Engagement Platform** is a full-stack web application developed using the MERN stack (MongoDB, Express.js, React.js, Node.js). It centralizes college event discovery, registration, conflict-free schedule checking, seat capacity enforcement, and verified co-curricular tracking into one responsive web platform. Unlike static college notice boards, CampusConnect introduces a rule-based **Event Clash Detector**, **Live Seat Availability Tracker**, **Interest-Based Recommendations**, and a gamified **Campus Event Passport** powered purely by deterministic JavaScript logic and MongoDB persistence.

---

## 2. Introduction & Problem Statement

### Introduction
Campus life includes hackathons, technical workshops, cultural fests, seminars, club activities, and sports tournaments. Managing these events smoothly requires timely communication for students and reliable registration/attendance tracking for organizers.

### Problem Statement
Currently, campus event notices are fragmented across WhatsApp groups, physical notice boards, and emails. Students frequently miss deadlines or register for overlapping events, while organizers face manual Google Sheet tracking, accidental overbooking, and unverified attendance logs.

### Objectives
1. Centralize all college events into a single searchable and filterable platform.
2. Prevent accidental double-booking through automated schedule overlap detection.
3. Guarantee accurate seat limits with atomic backend seat reservation.
4. Motivate student participation through verified points, rank progression, and badges.
5. Provide administrators with a protected dashboard for event CRUD and attendance confirmation.

---

## 3. Functional & Non-Functional Requirements

### Functional Requirements
- **Authentication & Authorization:** Public student registration, secure login/logout, role-based access (`student` vs `admin`).
- **Event Discovery:** Search by keyword, filter by category/date/availability, sort by upcoming/newest/seats/name.
- **Event Registration & Clash Check:** Pre-registration overlap check, custom warning modal, cancellation before event start, re-registration support.
- **Student Portal:** Personalized dashboard, My Events tabs, Saved Events bookmarks, Profile & Interests editor, Event Passport.
- **Admin Portal:** Create/Edit/Cancel/Delete events, view analytics, search participants, mark attendance (`present`/`absent`/`pending`) and sync passport points.

### Non-Functional Requirements
- **Security:** Password hashing via `bcryptjs`, HTTP-only JWT cookies, CSRF origin/header verification, server-side input validation, hidden `passwordHash`.
- **Responsiveness:** Desktop, tablet, and mobile layouts built with CSS Grid, Flexbox, and media queries without horizontal overflow.
- **Reliability:** Atomic seat reservation (`$inc` guarded by `$expr: { $lt: ['$registeredCount', '$maxParticipants'] }`) prevents overbooking even on simultaneous requests.
- **Maintainability:** Clean MVC-inspired backend structure and modular reusable React components.

---

## 4. Diagrams

### System Architecture Diagram

```mermaid
flowchart LR
  User["Student / Admin Browser"] -->|"React Router + Hooks"| UI["React.js Frontend (Vite)"]
  UI -->|"Fetch API (HTTP + JSON + Cookies)"| API["Express.js REST API"]
  API -->|"JWT + Role + CSRF Middleware"| Ctrl["Controllers & Business Logic"]
  Ctrl -->|"Mongoose ODM"| DB[("MongoDB Database")]
```

### Database Relationship Diagram

```mermaid
erDiagram
  USER ||--o{ REGISTRATION : creates
  EVENT ||--o{ REGISTRATION : receives
  USER ||--o{ EVENT : organizes
  USER }o--o{ EVENT : bookmarks

  USER {
    ObjectId _id
    string name
    string email
    string passwordHash
    string rollNumber
    string course
    string branch
    number year
    string role
    array interests
    array savedEvents
    number points
  }

  EVENT {
    ObjectId _id
    string title
    string category
    date startTime
    date endTime
    string venue
    number maxParticipants
    number registeredCount
    date registrationDeadline
    string status
  }

  REGISTRATION {
    ObjectId _id
    ObjectId userId
    ObjectId eventId
    string registrationStatus
    string attendanceStatus
    number pointsAwarded
  }
```

### Application Workflow Diagram (Registration + Clash Detector)

```mermaid
flowchart TD
  A["Student clicks Register"] --> B["POST /api/registrations/check-clash"]
  B --> C{"Overlap with active events?"}
  C -- Yes --> D["Show ClashWarning Modal"]
  D --> E{"Student decision"}
  E -- Cancel --> F["Abort Registration"]
  E -- "Acknowledge & Continue" --> G["POST /api/registrations (acknowledgeClash=true)"]
  C -- No --> G
  G --> H["Atomic Event Seat Reservation ($inc registeredCount)"]
  H --> I{"Seat available?"}
  I -- No --> J["Return 409 Event Full"]
  I -- Yes --> K["Create/Reactivate Registration Document"]
  K --> L["Update UI & Seat Tracker"]
```

---

## 5. Module Descriptions & Data Flow

1. **Authentication Module (`authController.js`, `authMiddleware.js`, `AuthContext.jsx`):**
   Handles signup, login, logout, JWT cookie creation, and route protection.
2. **Event Management Module (`eventController.js`, `EventForm.jsx`, `ManageEvents.jsx`):**
   Manages event listing, filtering, sorting, creation, editing, capacity validation, and history-preserving deletion.
3. **Registration & Clash Module (`registrationController.js`, `clashDetector.js`, `ClashWarning.jsx`):**
   Detects schedule overlaps, enforces deadlines and capacity atomically, and handles cancellations/re-registrations.
4. **Campus Event Passport Module (`userController.js`, `adminController.js`, `passportUtils.js`, `EventPassport.jsx`):**
   Awards points strictly when admins mark attendance `present`, recalculates totals dynamically to prevent drift, computes rank progress, and unlocks achievement badges.
5. **Recommendations & Bookmarks Module (`userController.js`, `StudentDashboard.jsx`, `SavedEvents.jsx`):**
   Maps student interests to event categories and persists bookmarked events in `User.savedEvents`.

### How Data Travels (Frontend -> Backend -> Database)
1. **Frontend:** A user submits a form or clicks Register in a React component (e.g., `EventDetails.jsx`).
2. **Service Layer:** `frontend/src/services/api.js` calls `fetch('/api/registrations', { method: 'POST', credentials: 'include', ... })`.
3. **Vite Proxy / Express Router:** Requests reach Express (`server.js`), pass through CORS, JSON parsing, `cookieParser`, `protect`, and `csrfProtect` middleware, and route to `registrationController.js`.
4. **Controller & Mongoose:** The controller validates inputs, executes Mongoose queries against MongoDB (`Event.findOneAndUpdate`, `Registration.create`), and returns structured JSON.
5. **UI Update:** React updates component state (`useState`), conditionally re-rendering seat availability bars and registration status without a page reload.

---

## 6. React Concepts & Syllabus Mapping

| Concept | Where Used in CampusConnect |
|---|---|
| JSX & Functional Components | All components in `frontend/src/components/` and `frontend/src/pages/` |
| Props & Component Composition | `EventCard`, `StatsCard`, `Modal`, `ConfirmDialog`, `SeatAvailability`, `EventForm` |
| `useState` | Form states, filter values, modals, loading/error states across all pages |
| `useEffect` | Fetching events on mount, debounced search, Escape key listener in `Modal.jsx` |
| `useRef` | Outside-click detection for profile dropdown in `Navbar.jsx` |
| `useContext` | Global auth state in `AuthContext.jsx` |
| Controlled Forms & Validation | `Login.jsx`, `Signup.jsx`, `Profile.jsx`, `EventForm.jsx` |
| Conditional Rendering | Auth buttons vs profile dropdown, loading spinners, empty states, locked vs unlocked badges |
| `map()`, `filter()`, `sort()` | Rendering event grids, filtering tabs in `MyEvents.jsx`, sorting & calculating badges |
| Destructuring & Spread Operator | Extracting props, updating immutable state objects (`setForm(prev => ({ ...prev, ... }))`) |
| Async/Await, Promises & Fetch API | `frontend/src/services/api.js` and `Promise.all` dashboard loading |
| React Router DOM & Params | `App.jsx` (`Routes`, `Route`), `useParams()` in `EventDetails`, `EditEvent`, `Participants` |
| Protected & Role Routes | `ProtectedRoute.jsx` and `AdminRoute.jsx` |
| CSS Grid, Flexbox & Media Queries | `global.css`, `components.css`, `pages.css` |

---

## 7. Testing Results

Automated unit test suites executed cleanly in this workspace:
- **Backend Unit Tests (`backend/tests/coreLogic.test.js`):** 6/6 tests passed (Clash Detector overlap & boundary checks, Passport points/levels/badges, Interest mapping, Seat Availability labels, and Event/Password validators).
- **Frontend Unit Tests (`frontend/tests/utils.test.js`):** 3/3 tests passed (Frontend Clash Detector, Points/Badges calculators, Date Formatter).
- **Production Build (`frontend`: `npm run build`):** Succeeded cleanly via Vite (`86 modules transformed`).
- *Note:* Live MongoDB integration tests require a running MongoDB server (`MONGO_URI` configured in `backend/.env`) and `npm run seed`.

---

## 8. 30+ Important Viva Questions & Answers

1. **What is CampusConnect and what problem does it solve?**
   It is a centralized college event management platform that eliminates fragmented announcements across WhatsApp and notice boards, prevents schedule clashes, tracks live seats, and records verified student participation.
2. **Why did you choose the MERN stack?**
   JavaScript is used uniformly across frontend (React) and backend (Node/Express), MongoDB stores flexible JSON-like documents cleanly with Mongoose schemas, and REST APIs keep the architecture simple and scalable.
3. **How does React differ from traditional multi-page HTML websites?**
   React builds a Single Page Application (SPA) where React Router swaps views dynamically without full page reloads, using a Virtual DOM for fast updates.
4. **What is JSX?**
   JSX (JavaScript XML) allows writing HTML-like UI markup directly inside JavaScript functions, which Vite compiles into `React.createElement` calls.
5. **Explain `useState` and `useEffect` in your project.**
   `useState` stores reactive component data (such as search inputs or fetched event lists), while `useEffect` runs side effects like fetching API data on component mount or when filter dependencies change.
6. **Where did you use `useRef`?**
   In `Navbar.jsx`, `useRef` holds a reference to the profile dropdown DOM element so clicking outside closes the menu cleanly.
7. **How does `ProtectedRoute` work?**
   It reads authentication state from `AuthContext`; while loading it shows a spinner, if unauthenticated it redirects to `/login` using `<Navigate>`, otherwise it renders `children`.
8. **How do you prevent ordinary students from accessing Admin pages or APIs?**
   On the frontend, `AdminRoute` checks `user.role === 'admin'`. More importantly, on the backend, every admin endpoint uses both `protect` (verifies JWT) and `requireAdmin` (verifies `req.user.role === 'admin'`) middleware, and public signup hardcodes `role: 'student'`.
9. **Why should passwords never be stored in plaintext? How did you hash them?**
   Plaintext passwords leak user credentials if the database is breached. We hash passwords with `bcryptjs` (salt rounds = 10) before saving `passwordHash`, and mark `passwordHash` with `select: false` so it is never returned in queries.
10. **How does JWT authentication with HTTP-only cookies work?**
    On login, the server signs a JWT containing `userId` and `role`, stores it in an `httpOnly` cookie so JavaScript (`document.cookie`) cannot steal it via XSS, and verifies it on subsequent requests.
11. **How did you protect against CSRF when using cookies?**
    We set `sameSite: 'lax'` on the cookie and enforce `csrfProtect` middleware that checks the custom `X-Requested-With: CampusConnect` header or allowed `Origin` on state-changing requests.
12. **Explain the Event Clash Detector overlap condition.**
    Two events overlap if and only if `newEventStart < existingEventEnd && newEventEnd > existingEventStart`. Using strict `<` and `>` ensures back-to-back events touching at an exact boundary (e.g., 11:00 AM end and 11:00 AM start) do not trigger false warnings.
13. **Does the Clash Detector only run on the frontend?**
    No. The frontend calls `/api/registrations/check-clash` to show the `ClashWarning` modal, and the backend also re-verifies clashes inside `POST /api/registrations` unless `acknowledgeClash: true` is sent.
14. **How do you prevent overbooking if two students click Register for the last seat simultaneously?**
    The backend uses an atomic `Event.findOneAndUpdate` query conditioned on `$expr: { $lt: ['$registeredCount', '$maxParticipants'] }` with `$inc: { registeredCount: 1 }`. MongoDB executes single-document updates atomically, so only one request succeeds for the final seat.
15. **How does the Registration model prevent duplicate registrations for the same user and event?**
    It defines a compound unique index `registrationSchema.index({ userId: 1, eventId: 1 }, { unique: true })`. If a user cancels and re-registers, the existing document's `registrationStatus` is flipped back to `'registered'`.
16. **How are points awarded in the Campus Event Passport?**
    Registering alone awards 0 points. Only when an administrator marks `attendanceStatus` as `'present'` does the backend assign points based on event category (e.g., Hackathon: 50, Technical: 30, Workshop: 20, Seminar: 10).
17. **How do you prevent duplicate points or inaccurate totals if attendance is toggled?**
    When attendance is updated, `pointsAwarded` is set on that registration (`0` if absent/pending, category points if present), and the student's `User.points` is recalculated directly by summing `pointsAwarded` across all their `present` registrations.
18. **How are achievement badges calculated?**
    `calculateBadges()` inspects all confirmed (`present`) registrations, counts total events, Technical events, Cultural/Creative Arts events, Workshops, Hackathons, and distinct categories, and unlocks each badge when its threshold is met.
19. **How do Interest-Based Recommendations work without AI?**
    Each student interest (like `Coding` or `Photography`) maps to matching event categories in `INTEREST_TO_CATEGORIES`. The backend queries upcoming open events in those categories, excludes events the student already registered for, and falls back to popular upcoming events if needed.
20. **What happens when an admin tries to delete an event that already has registrations?**
    To preserve student participation history, `DELETE /api/events/:id` checks `Registration.countDocuments({ eventId })`. If history exists, it marks the event `cancelled` instead of hard-deleting it; otherwise, it deletes it permanently.
21. **Why can't an admin reduce `maxParticipants` below the current registered count?**
    During `PUT /api/events/:id`, the backend counts active registrations and rejects the update with HTTP 400 if `maxParticipants < currentRegisteredCount`, preventing invalid negative remaining seats.
22. **How does the Vite proxy help during development?**
    In `vite.config.js`, requests to `/api` are proxied from `http://localhost:5173` to `http://localhost:5000`, keeping frontend Fetch calls clean and avoiding same-site cookie issues during local dev.
23. **What is CORS and why is `credentials: true` needed?**
    CORS (Cross-Origin Resource Sharing) controls which origins can call the API. Enabling `credentials: true` with an explicit `CLIENT_URL` origin allows the browser to send and receive HTTP-only auth cookies securely.
24. **Why did you use Mongoose instead of raw MongoDB drivers?**
    Mongoose provides structured schemas, built-in validation rules, timestamps, clean `populate()` joins across references (`userId`, `eventId`), and clearer error handling.
25. **What is the difference between `PUT` and `PATCH` in your REST API?**
    `PUT` replaces/updates a full resource (like updating an entire event or user profile), while `PATCH` performs targeted partial state updates (like cancelling a registration, updating event status, or marking attendance).
26. **How did you handle broken or missing event poster images?**
    Every event image `<img>` tag includes an `onError` handler that swaps `src` to the local `/images/event-fallback.svg` asset so broken links never show ugly browser placeholders.
27. **What HTTP status codes do your APIs return?**
    `200` (OK), `201` (Created), `400` (Validation error), `401` (Unauthorized/unauthenticated), `403` (Forbidden/non-admin or CSRF), `404` (Not found), `409` (Conflict—duplicate email, already registered, full event, or schedule clash), `500` (Server error).
28. **How is the frontend responsive across devices?**
    We use CSS Grid (`repeat(3, ...)` collapsing to 2 and 1 columns via `@media` queries), Flexbox wrapping, sticky navbar with a mobile hamburger drawer, and a collapsible admin sidebar.
29. **What is `Promise.all` and where did you use it?**
    `Promise.all` runs multiple independent async Fetch requests concurrently (e.g., stats, featured events, and upcoming events on `Home.jsx`, or registrations, recommendations, and passport on `StudentDashboard.jsx`) to reduce page load time.
30. **What improvements would you add next to CampusConnect?**
    QR-code ticket check-ins at event venues, downloadable PDF certificates from the Event Passport, and `.ics` calendar export for registered events.

---

## 9. Five-Minute Project Demonstration Script

- **0:00 – 0:45 (Introduction & Homepage):** Open `/` (`Home`). Point out the dark navy hero, live backend statistics strip, featured events, 9 category cards, and "How It Works" flow.
- **0:45 – 1:30 (Discovery & Live Seat Tracker):** Click `Explore Events` (`/events`). Demonstrate instant keyword search, category/timeframe filtering, sorting, and point out the `Almost Full (1 / 5 seats left)` progress indicator on *Entrepreneurship Bootcamp*.
- **1:30 – 2:30 (Student Login, Clash Detector & Registration):** Log in with the demo student button (`raghav@campusconnect.edu`). Visit *Battle of Bands*, click `Register`, and show the custom **ClashWarning** modal detecting overlap with *WebCraft — React Workshop*. Cancel or acknowledge, and demonstrate bookmarking (`Saved Events`).
- **2:30 – 3:30 (Student Dashboard & Campus Event Passport):** Open `Student Dashboard` (`/dashboard`) showing interest-based recommendations and upcoming schedule, then open `Event Passport` (`/passport`) highlighting earned points, current rank progress bar, unlocked vs locked badges, and verified participation table.
- **3:30 – 4:45 (Admin Portal & Attendance Confirmation):** Log out and log in as Admin (`admin@campusconnect.edu`). Show `Admin Dashboard` analytics, `Manage Events`, and open `Participants & Attendance`. Mark a pending student as `Present`, show the confirmation toast, and explain how the student's Event Passport updates automatically.
- **4:45 – 5:00 (Wrap-Up):** Summarize the MERN stack, security safeguards, and core engineering highlights.

