# MediSlot Clinic Appointment Booking System

A full-stack MERN clinic appointment booking and tracking platform built for **ITUE301 Open-Book Practical Examination (Set B)**.

- **Frontend:** React (Vite), React Router (`react-router-dom`), Axios, `React.lazy` + `Suspense`, `AuthContext`
- **Backend:** Express.js (`/api/v1/`), JWT authentication, `bcryptjs`, `node-cache`, Node.js `EventEmitter`
- **Database:** MongoDB with Mongoose (`User`, `Doctor`, `Appointment` schemas + indexes + error mapping)

---

## Folder Structure

```text
itue301-exam-24DCE011-A/
├── backend/
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── cache.js
│   ├── constants.js
│   ├── seed.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/client.js
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
├── .gitignore
└── README.md
```

---

## MongoDB Setup Steps

1. Ensure MongoDB Community Server is running locally on port `27017` (or use a MongoDB Atlas connection string).
2. Create `backend/.env` from `backend/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=your_secret_key_here
   ```
3. Seed sample doctors (including one with `isAvailable: false`) and demo accounts:
   ```bash
   cd backend
   npm run seed
   ```
   Seeded demo logins:
   - **Patient:** `patient@medislot.com` / `Patient@123`
   - **Doctor:** `doctor@medislot.com` / `Doctor@123`

---

## Running Backend & Frontend

### Backend (`node server.js` or `npm start`)
```bash
cd backend
npm install
npm start        # runs: node server.js
```
The Express API runs at `http://localhost:5000/api/v1`.

### Frontend (Vite + React)
1. Create `frontend/.env` from `frontend/.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
2. Install and start the dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Build for production:
   ```bash
   cd frontend
   npm run build
   ```

---

## REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register a patient (`role` forced to `patient`, bcrypt hash) |
| `POST` | `/api/v1/auth/login` | Public | Verify password and issue 1h JWT (`{ id, role }`) |
| `GET` | `/api/v1/doctors` | Public | List doctors with fees (60s `node-cache`, `X-Cache` header) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` and invalidate `doctors:all` cache |
| `POST` | `/api/v1/appointments` | Patient | Validate slot, check clashes, compute fee, emit reminder |
| `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments (`populate` doctor) |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel `booked` appointment (`403` if not owner) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Move forward only (`booked -> checked-in -> in-consultation -> completed`) |

---

## Task 2: Lazy Loading Bundle Size Measurement

Measured with `npm run build` (`vite v6.4.6`) before and after switching `DoctorPanel` to `React.lazy(() => import('./pages/DoctorPanel'))` + `<Suspense>`:

| Build Configuration | Main JS Bundle (`index-*.js`) | Lazy Chunk (`DoctorPanel-*.js`) |
| --- | --- | --- |
| **Before lazy loading** (static `import DoctorPanel`) | `257.66 kB` (gzip: `86.79 kB`) | None (bundled into main JS) |
| **After lazy loading** (`React.lazy` + `Suspense`) | `258.00 kB` (gzip: `87.03 kB`) | `1.08 kB` (gzip: `0.56 kB`) |

*Note:* `DoctorPanel` is split into a dedicated `dist/assets/DoctorPanel-tOLdlOyW.js` (`1.08 kB`) chunk that is downloaded only when navigating to `/doctor`. Because `DoctorPanel` is small and Vite injects its dynamic-import preload helper into `index-*.js` when code-splitting is first introduced, the main chunk differs by `+0.34 kB` while isolating all doctor-panel code out of the initial patient bundle.

---

## Task 3: Richardson Maturity Model Analysis

MediSlot reaches **Level 2** of the Richardson Maturity Model because it organizes endpoints around distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`) and uses standard HTTP verbs (`GET`, `POST`, `PATCH`) paired with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`). It does not reach Level 3 because responses return structured JSON data without embedded HATEOAS hypermedia links (`_links`) describing next available state transitions.

---

## Task 5: Caching, Event-Driven Reminder Evidence & Scaling Analysis

### (b) `GET /api/v1/doctors` Cache Response-Time Measurements

Measured across 3 cache `MISS` requests (after cache invalidation) and 3 cache `HIT` requests:

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | `10.18` | `1.34` |
| 2 | `2.78` | `1.03` |
| 3 | `2.16` | `1.10` |
| **Average** | **`5.04 ms`** | **`1.16 ms`** |

*(Server-side `requestLogger` execution times averaged `4.18 ms` on MISS vs `0.43 ms` on HIT.)*

**Interpretation:** Cache `HIT` responses are roughly **4.3x faster** end-to-end (and ~9.7x faster inside Express) because `node-cache` serves the serialized doctors list directly from process RAM instead of executing a MongoDB query over TCP.

### (c) Non-Blocking Asynchronous Reminder Log Evidence

Server console output during `POST /api/v1/appointments` confirms the `201` HTTP response finishes in `15.93 ms` before the 2-second simulated SMS reminder completes:

```text
[REMINDER] start | 2026-12-08T09:01:18.507Z | Appointment MS478499842 with Dr. Rohan Patel on 2026-12-20 at 10:00
[POST] /api/v1/appointments 201 15.93 ms
...
[REMINDER] done  | 2026-12-08T09:01:20.513Z | SMS reminder sent for MS478499842
```

### (d) Multi-Instance Scaling Analysis (3 Instances Behind a Load Balancer)

Running 3 instances breaks stateless service design because `node-cache` lives in each process's private memory—a `PATCH /doctors/:id` only invalidates one instance's cache while the other two keep serving stale availability until TTL expiry—and the in-process `EventEmitter` drops pending 2-second reminders if an instance restarts or scales down. Furthermore, a read-then-write slot-clash check (`findOne` followed by `create`) across separate instances creates a race condition where two concurrent patients can pass `findOne` simultaneously and double-book the same slot. To make the API stateless and safe horizontally, replace `node-cache` with a shared **Redis** cache, replace `EventEmitter` with a durable message queue/broker (e.g., **BullMQ/Redis** or **RabbitMQ**), and enforce slot uniqueness atomically in MongoDB using a **partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }`.
