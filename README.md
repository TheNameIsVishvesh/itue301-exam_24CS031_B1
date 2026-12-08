# SwiftParcel – Courier Booking & Tracking System

**Course:** ITUE301 – Advanced Web Development Frameworks  
**Roll Number:** 24CS031  
**Batch:** B1  

---

## 1. Project Overview

SwiftParcel is a full-stack courier booking, tracking, and hub operations management system. Customers can register, log in, book standard or express parcels with live fare estimation, view and filter their shipments, and cancel booked parcels. Operations agents can advance parcel delivery stages sequentially and toggle hub operational status with automatic cache invalidation.

---

## 2. Technology Stack

- **Frontend:** React 19, Vite 6, React Router DOM 7
- **Backend:** Node.js, Express.js 4, Mongoose 8
- **Database:** MongoDB Atlas
- **Security:** JSON Web Tokens (`jsonwebtoken`, 1h expiry), `bcrypt`
- **Performance & Events:** `node-cache` (TTL 60s), Node.js `EventEmitter`

---

## 3. Folder Structure

```text
itue301-exam_24CS031_B1/
├── .env.example
├── .gitignore
├── README.md
├── 24CS031_SetA_Report.pdf
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   ├── server.js
│   ├── config/
│   │   └── cache.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   └── routes/
│       ├── authRoutes.js
│       ├── hubRoutes.js
│       └── parcelRoutes.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── NavBar.jsx
        │   ├── ParcelCard.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   └── AuthContext.jsx
        └── pages/
            ├── AgentPanel.jsx
            ├── BookParcelPage.jsx
            ├── LoginPage.jsx
            └── MyParcelsPage.jsx
```

---

## 4. Installation Instructions

```bash
# 1. Clone the repository
git clone https://github.com/TheNameIsVishvesh/itue301-exam_24CS031_B1.git
cd itue301-exam_24CS031_B1

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install
```

---

## 5. Frontend Startup Instructions

Create `frontend/.env` from `frontend/.env.example`:

```bash
cd frontend
npm run dev
```

For production build and preview:

```bash
npm run build
npm run preview
```

---

## 6. Backend Startup Instructions

Create `backend/.env` from `backend/.env.example`, seed the database, and start the server:

```bash
cd backend
node seed.js
node server.js
```

Or using npm:

```bash
npm start
```

---

## 7. MongoDB Atlas Configuration

1. Create a MongoDB Atlas cluster and database user with read/write permissions.
2. Allow network access from your IP address in Atlas Network Access.
3. Copy the SRV connection string into `backend/.env` as `MONGO_URI`.
4. Run `node seed.js` to idempotently insert 4 courier hubs (including 1 non-operational hub) and the default agent account (`agent@swiftparcel.in`).

---

## 8. Environment Variables

See `.env.example`, `backend/.env.example`, and `frontend/.env.example`:

| Variable | Location | Description |
|---|---|---|
| `PORT` | `backend/.env` | Express server port (default `5000`) |
| `MONGO_URI` | `backend/.env` | MongoDB Atlas connection URI |
| `JWT_SECRET` | `backend/.env` | Secret key for signing JWTs |
| `JWT_EXPIRES_IN` | `backend/.env` | Token lifetime (`1h`) |
| `VITE_API_URL` | `frontend/.env` | Backend API base URL (`http://localhost:5000`) |

---

## 9. API Endpoint Documentation

| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Any | Register a new customer (`role` forced to `customer`) |
| `POST` | `/api/v1/auth/login` | Public | Any | Authenticate and receive 1h JWT |
| `GET` | `/api/v1/hubs` | Public | Any | List hubs (`node-cache` 60s TTL, `X-Cache: HIT/MISS`) |
| `PATCH` | `/api/v1/hubs/:id` | Bearer JWT | `agent` / `admin` | Update hub and invalidate `hubs:all` cache |
| `POST` | `/api/v1/parcels` | Bearer JWT | Authenticated | Validate, calculate charge, book parcel, emit event |
| `GET` | `/api/v1/parcels/my` | Bearer JWT | Authenticated | List caller's parcels with populated `originHubId` |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Bearer JWT | Owner / Agent | Cancel a `booked` parcel |
| `PATCH` | `/api/v1/parcels/:id/status` | Bearer JWT | `agent` / `admin` | Advance status (`booked` → `in-transit` → `out-for-delivery` → `delivered`) |

---

## 10. Richardson Maturity Model Level

**Level 2 (HTTP Verbs & Status Codes):**  
The API models distinct domain resources (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/auth`) and uses standard HTTP methods (`GET`, `POST`, `PATCH`) with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`). It does not implement Level 3 HATEOAS hypermedia links in response payloads.

---

## 11. Before / After Lazy-Loading Bundle-Size Table

Measured from `vite build` in `frontend/`:

| Build Configuration | Main JS Bundle (`index-*.js`) | Main JS (gzip) | `AgentPanel` Chunk | Build Time |
|---|---|---|---|---|
| **Before** (Static import) | `279.64 kB` | `87.95 kB` | `0 kB` (bundled in main) | `585 ms` |
| **After** (`React.lazy` + `Suspense`) | `277.10 kB` | `87.72 kB` | `3.94 kB` (`1.56 kB` gzip) | `619 ms` |

---

## 12. Cache MISS / HIT Response-Time Table

Measured against `GET /api/v1/hubs` backed by MongoDB Atlas (`TTL = 60s`, key `hubs:all`):

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
|---|---|---|
| Run 1 | `904.59` | `6.49` |
| Run 2 | `1070.56` | `14.11` |
| Run 3 | `83.73` | `14.91` |
| **Average** | **`686.29 ms`** | **`11.84 ms`** |

**Explanation:** On a cache `MISS`, Express queries MongoDB Atlas over the network, incurring TLS/Atlas round-trip and query execution latency (~686 ms average). On a cache `HIT`, `node-cache` serves the serialized hub list directly from in-process RAM in ~11.84 ms (~58× faster).

---

## 13. EventEmitter Asynchronous Processing

When `POST /api/v1/parcels` saves a new parcel, it calls `parcelEvents.emit('parcel-booked', { trackingId, destinationCity, email })` using a shared `ParcelEventEmitter` instance (`backend/events/parcelEvents.js`) and immediately returns HTTP `201`. The listener (`backend/listeners/notificationListener.js`), registered once at server startup, logs `[NOTIFY] start`, simulates a 2-second SMS dispatch via `setTimeout`, and logs `[NOTIFY] done` inside a `try/catch` block. Consequently, `requestLogger` logs the `201` response (~340 ms) nearly 2 seconds before `[NOTIFY] done` appears.

---

## 14. Scaling Analysis

If three backend instances run behind a load balancer, each instance maintains its own isolated in-process `node-cache` and `EventEmitter` memory space. Consequently, `node-cache` becomes inconsistent across instances (updating a hub on instance A invalidates only instance A's cache, leaving instances B and C serving stale hub data until their 60s TTL expires), and an in-process `EventEmitter` cannot deliver events across separate Node.js processes. To preserve a stateless backend architecture, replace `node-cache` with a shared **Redis** cache and replace the in-process `EventEmitter` with a distributed message broker such as **RabbitMQ** or **Apache Kafka**.

---

## 15. Testing Instructions

1. Start MongoDB Atlas-connected backend: `cd backend && node server.js`.
2. Verify `GET /api/v1/hubs` returns `X-Cache: MISS` then `X-Cache: HIT`.
3. Register a customer via `POST /api/v1/auth/register` (confirm `role: "customer"`), log in via `POST /api/v1/auth/login`, and test `401`/`403` guards.
4. Book parcels via `POST /api/v1/parcels`, verify backend-calculated charges, immediate `201` response, and `[NOTIFY] start` / `[NOTIFY] done` server logs.
5. Test status transitions (`booked` → `in-transit` → `out-for-delivery` → `delivered`) and cancellation restrictions.
6. Start the frontend (`cd frontend && npm run dev`) and verify login, booking, live estimate, parcel filtering, cancellation, and lazy loading of `/agent`.
