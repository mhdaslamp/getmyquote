# GetMyQuote – B2B Request a Quote Platform

A full-stack B2B service request and quotation tracking application inspired by [GetMyServ](https://www.getmyserv.com/), built for businesses operating across the United Arab Emirates.

## Video Walkthrough

- **Demo & Architecture Walkthrough**: [Watch the 3-minute Video Walkthrough](https://drive.google.com/file/d/1JP3sEcqbEJej244MjN78cNcUbqHWGagf/view)
- **Live Frontend**: https://getmyquote.vercel.app
- **Live Backend API**: https://getmyquote.onrender.com

## Overview

GetMyQuote connects UAE businesses seeking professional services with service providers who submit quotations. This application implements the core service request management workflow:

- Submitting new B2B service requests with budget (in AED), category, and UAE city.
- Browsing active service requests with real-time quotation counts.
- Filtering service requests by business category via the backend REST API.
- Tracking platform-wide request and quotation totals on a clean, responsive dashboard.

---

## Features

- **B2B Dashboard**: Displays total service requests, total quotations received, and a responsive card grid of submitted requests.
- **Category Filtering**: Server-backed filtering across all 10 supported UAE business service categories (`All Categories` plus 10 specific categories).
- **Create Service Request Modal**: Validated form with inline error messages, API error handling, loading/disabled submission state, UAE city quick-selection, and instant dashboard refresh with success notifications.
- **RESTful NestJS Backend**: Modular architecture with `RequestsModule`, `QuotesModule`, and `PrismaModule`, DTO validation using `class-validator` and `class-transformer`, and centralized exception handling without leaking stack traces.
- **PostgreSQL & Prisma ORM**: Two relational tables (`Request` and `Quote`) utilizing Prisma relation counting (`_count.quotes`) and an automated realistic UAE seed script.
- **Automated Testing**: Jest + NestJS testing suite covering request creation, validation errors (HTTP 400), category filtering, and missing resource handling (HTTP 404).

---

## Technology Stack

### Frontend
- **Framework**: Next.js (App Router) & React
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Primitives**: shadcn/ui (`Dialog`, `Select`, `Button`, `Badge`, `Card`, `Input`, `Label`)
- **Icons**: Lucide React

### Backend
- **Framework**: NestJS
- **Language**: TypeScript
- **Validation**: `class-validator` & `class-transformer`
- **Testing**: Jest, `@nestjs/testing`, Supertest

### Database
- **Database**: PostgreSQL
- **ORM**: Prisma ORM

---

## Architecture

The repository uses a clean monorepo structure separating the frontend web application and backend REST API:

```text
getmyquote/
├── frontend/                   # Next.js App Router application
│   ├── app/                    # Global layout, styles, and main page
│   ├── components/             # Dashboard, Navbar, RequestCard, Filter, Create Modal
│   │   └── ui/                 # Reusable shadcn/ui primitives
│   ├── lib/                    # API client module (api.ts), constants, formatters
│   └── types/                  # TypeScript interfaces for requests & API responses
│
├── backend/                    # NestJS REST API application
│   ├── prisma/
│   │   ├── schema.prisma       # Request and Quote models
│   │   └── seed.ts             # UAE sample requests & quotations seeder
│   ├── src/
│   │   ├── common/             # Service categories, UAE cities, global exception filter
│   │   ├── prisma/             # Global PrismaService & PrismaModule
│   │   ├── quotes/             # QuotesModule, QuotesService, QuotesController
│   │   ├── requests/           # RequestsModule, controller, service, DTOs, Jest specs
│   │   ├── app.module.ts
│   │   └── main.ts
│   └── test/                   # Jest E2E configuration
│
├── docker-compose.yml          # Optional PostgreSQL 16 local container
├── .env.example                # Root environment variable template
└── README.md
```

### Separation of Concerns
- **Controllers** (`RequestsController`, `QuotesController`): Handle HTTP routing, query/body binding, and HTTP status codes.
- **DTOs** (`CreateRequestDto`, `FilterRequestsDto`): Enforce payload sanitization and validation rules before hitting business logic.
- **Services** (`RequestsService`, `QuotesService`): Encapsulate business logic and Prisma database queries.
- **Frontend API Layer** (`frontend/lib/api.ts`): Centralizes `fetch` requests, error parsing, and typed responses away from UI components.

---

## Database Design & Relationships

The PostgreSQL schema defines two core models in `backend/prisma/schema.prisma`:

1. **`Request`**
   - `id` (`String`, UUID primary key)
   - `title` (`String`)
   - `category` (`String`)
   - `budget` (`Decimal(12, 2)`)
   - `city` (`String`)
   - `createdAt` (`DateTime`)
   - `updatedAt` (`DateTime`)
   - `quotes` (`Quote[]` relation)

2. **`Quote`**
   - `id` (`String`, UUID primary key)
   - `requestId` (`String`, foreign key referencing `Request.id` with `onDelete: Cascade`)
   - `amount` (`Decimal(12, 2)`)
   - `description` (`String?`, optional)
   - `createdAt` (`DateTime`)

### Relationship Summary
- **One-to-Many (`1:N`)**: One `Request` can have zero, one, or many `Quote` records. Each `Quote` belongs to exactly one `Request`.
- **Quotation Counting**: Endpoints retrieve quotation counts using Prisma's native relation counter:
  ```ts
  include: {
    _count: {
      select: { quotes: true },
    },
  }
  ```

---

## API Documentation

Base URL (local): `http://localhost:3001`

### 1. Create a Service Request
- **Endpoint**: `POST /requests`
- **Status Codes**: `201 Created`, `400 Bad Request`, `500 Internal Server Error`
- **Request Body**:
  ```json
  {
    "title": "Website Development for Startup",
    "category": "Software & IT",
    "budget": 5000,
    "city": "Dubai"
  }
  ```
- **Supported Categories**:
  - `PRO Services & Company Setup`
  - `Tax & Compliance`
  - `Accounts & Bookkeeping`
  - `Banking Services`
  - `Software & IT`
  - `Digital Marketing`
  - `HR & Staffing`
  - `Insurance`
  - `Legal Services`
  - `Other Business Services`
- **Example Response (`201 Created`)**:
  ```json
  {
    "id": "a1b2c3d4-...",
    "title": "Website Development for Startup",
    "category": "Software & IT",
    "budget": 5000,
    "city": "Dubai",
    "quotesCount": 0,
    "_count": { "quotes": 0 },
    "createdAt": "2026-12-26T08:00:00.000Z",
    "updatedAt": "2026-12-26T08:00:00.000Z"
  }
  ```

### 2. List Service Requests (with optional Category Filter)
- **Endpoint**: `GET /requests` or `GET /requests?category=Software%20%26%20IT`
- **Status Codes**: `200 OK`, `500 Internal Server Error`
- **Response**: JSON array of requests ordered by `createdAt` descending, each with `quotesCount` and `_count.quotes`.

### 3. Get Single Service Request
- **Endpoint**: `GET /requests/:id`
- **Status Codes**: `200 OK`, `404 Not Found`, `500 Internal Server Error`

### 4. Get Dashboard Summary Stats
- **Endpoint**: `GET /requests/stats`
- **Status Codes**: `200 OK`
- **Response**:
  ```json
  {
    "totalRequests": 10,
    "totalQuotations": 15
  }
  ```

### 5. Get Quotes Summary
- **Endpoint**: `GET /quotes/summary`
- **Status Codes**: `200 OK`

---

## Prerequisites

- **Node.js** v18+ (verified on v24.14.0)
- **npm** v9+
- **PostgreSQL** 14+ (local installation or Docker via `docker-compose.yml`)

---

## Installation & Setup

### 1. Clone the repository
```bash
git clone <repository-url>
cd getmyquote
```

### 2. Configure Environment Variables
Copy the example environment files and update credentials as needed:

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env.local
```

**Backend (`backend/.env`)**:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:55432/getmyquote?schema=public"
PORT=3001
CORS_ORIGIN="http://localhost:3000"
```

> Note: `docker-compose.yml` maps PostgreSQL to host port `55432` to avoid colliding with any local PostgreSQL installations or other containers on ports `5432`–`5434`. If you use a local PostgreSQL server instead of Docker, change `55432` to `5432` and use your local credentials.

**Frontend (`frontend/.env.local`)**:
```env
NEXT_PUBLIC_API_URL="http://localhost:3001"
```

### 3. Start PostgreSQL (Optional via Docker)
If you do not have a local PostgreSQL instance running:
```bash
docker compose up -d
```

### 4. Install Dependencies
```bash
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install
```

### 5. Run Prisma Migrations & Generate Client
From the `backend/` directory:
```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 6. Seed the Database
Insert realistic UAE service requests across all 7 Emirates (including requests with 0 and multiple quotes):
```bash
cd backend
npm run prisma:seed
```

---

## Running the Application

### Start the Backend (NestJS)
```bash
cd backend
npm run start:dev
```
The API runs on `http://localhost:3001`.

### Start the Frontend (Next.js)
```bash
cd frontend
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## Running Automated Tests

Run the Jest test suite from the `backend/` directory:
```bash
cd backend
npm run test
```

Implemented test cases in `backend/src/requests/requests.controller.spec.ts`:
1. **Create Request (Valid Input)**: Verifies `POST /requests` persists valid input and returns HTTP `201`.
2. **Invalid Budget Validation**: Verifies negative and zero budgets return HTTP `400` with validation errors without persisting data.
3. **Filter by Category**: Verifies `GET /requests?category=Software%20%26%20IT` queries and returns only matching requests along with quote counts.
4. **Not Found Handling**: Verifies `GET /requests/:id` returns HTTP `404` when a request does not exist.

---

## Screenshots

> Add screenshots of the running application here before submission:
> - Dashboard overview (light-green statistics panels & service request cards)
> - Category filter active state
> - Create Service Request modal (with validation & UAE city pills)
> - Mobile responsive view

---

## Deployment Instructions

1. **PostgreSQL**: Provision a managed PostgreSQL database (e.g., Supabase, Neon, RDS, or Railway) and obtain the connection string (`DATABASE_URL`).
2. **Backend (NestJS)**:
   - Set `DATABASE_URL`, `PORT`, and `CORS_ORIGIN` (set to your deployed frontend URL).
   - Build and run migrations:
     ```bash
     npm ci
     npx prisma generate
     npx prisma migrate deploy
     npm run build
     npm run start:prod
     ```
3. **Frontend (Next.js)**:
   - Deploy to Vercel or any Node.js host.
   - Set `NEXT_PUBLIC_API_URL` to your deployed NestJS backend URL.
   - Build and start:
     ```bash
     npm ci
     npm run build
     npm run start
     ```
