# SwiftParcel Courier Booking & Tracking System

## Student Details
- **Name:** Jainam Khetani
- **Enrollment Number:** 24cs039
- **Course:** ITUE301 — Advanced Web Development Frameworks
- **Institution:** CHARUSAT
- **Question Paper:** Set A
- **Repository:** `itue301-exam-24cs039-A`

---

## Project Overview
SwiftParcel is a regional courier booking and tracking web application built with React (Vite), React Router, Express.js, MongoDB (Mongoose), JWT authentication, `node-cache`, and Node.js `EventEmitter`.

---

## Setup & Run Commands

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
# Update MONGO_URI, JWT_SECRET, and PORT in backend/.env
npm install
npm run seed
npm start
```

### 2. Frontend Setup
```bash
cd frontend
cp .env.example .env
# Update VITE_API_URL in frontend/.env (default: http://localhost:5000)
npm install
npm run dev
```

---

## MongoDB Setup & Seed Instructions
1. Create a MongoDB Atlas cluster (or local MongoDB instance) and copy your connection string into `backend/.env` as `MONGO_URI`.
2. Run the idempotent seed script to insert the three initial hubs (`Ahmedabad Hub`, `Surat Hub`, and non-operational `Rajkot Hub`):
   ```bash
   cd backend
   npm run seed
   ```

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a new customer (role forced to `customer`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return 1h JWT |
| `GET` | `/api/v1/hubs` | Public | List all hubs (including non-operational) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle hub `isOperational` status |
| `POST` | `/api/v1/parcels` | Customer | Book a parcel (server-side charge calculation) |
| `GET` | `/api/v1/parcels/my` | Customer | Get logged-in customer's parcels (newest first) |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner | Cancel a `booked` parcel |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Advance parcel status (`booked` -> `in-transit` -> `out-for-delivery` -> `delivered`) |

## Richardson Maturity Model
This API implements **Richardson Maturity Model Level 2** because it models domain entities as distinct resource URIs (`/api/v1/hubs`, `/api/v1/parcels`), uses standard HTTP methods (`GET`, `POST`, `PATCH`) for operations, and returns semantically accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
It does not implement Level 3 (HATEOAS), as responses return structured JSON data without hypermedia navigation links.

## Frontend Bundle Size (Before vs After Lazy Loading)

| Build | Main JS Bundle | Gzip Size | AgentPanel Chunk |
| :--- | :--- | :--- | :--- |
| Before (Static Import) | `270.57 kB` (`index-MTSNRqY6.js`) | `85.42 kB` | Included in main bundle |
| After (`React.lazy` + `Suspense`) | `272.10 kB` (`index-N5D9J_6c.js`) | `86.05 kB` | `0.49 kB` (`AgentPanel-DcsosRdu.js`, gzip `0.30 kB`) |

## Cache MISS / HIT Timing Analysis

| Trial | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :--- | :--- |
| 1 | _TBD_ | _TBD_ |
| 2 | _TBD_ | _TBD_ |
| 3 | _TBD_ | _TBD_ |
| **Average** | **_TBD_** | **_TBD_** |

_Interpretation: To be added after collecting genuine Thunder Client / Postman measurements._

## Scaling Analysis
When the backend is scaled horizontally across three load-balanced Node.js instances, each instance maintains its own isolated in-memory `node-cache`, so invalidating `hubs:all` on one instance leaves stale data on the other two until their 60-second TTL expires. Similarly, `EventEmitter` events are strictly local to a single Node.js process and are not durable—if an instance crashes before the 2-second notification completes, the event is lost. To scale reliably, replace `node-cache` with a shared **Redis** cache so all instances read and invalidate the same key, and replace in-process `EventEmitter` with a distributed **message queue** (e.g., RabbitMQ or BullMQ/Redis) while keeping all application instances stateless.
