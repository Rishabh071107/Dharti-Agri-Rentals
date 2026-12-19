# 🌾 Dharti Agri Rentals
### Agricultural Equipment Rental Management System

**Team Number:** 20

---

## 👥 Team Details

| Role | Name |
|---|---|
| Team Captain | Rishabh M |
| Team Member | Ashwin K |
| Team Member | Yalini Sri T |

---

## 📌 Project Overview

Dharti Agri Rentals is a digital agricultural equipment rental management platform designed to simplify the process of renting farming machinery and equipment.

The platform connects farmers, equipment rental managers, machine operators and business owners through a centralized system.

It aims to digitize traditional agricultural rental operations, improve machine utilization, prevent scheduling conflicts, ensure transparent billing and provide better financial visibility.

## 🎯 Key Objectives

- Digitize farmer registration and field management.
- Simplify agricultural equipment booking.
- Enable intelligent machine and operator scheduling.
- Prevent double bookings and scheduling conflicts.
- Track machine usage and completed field acreage.
- Provide transparent invoices and payment records.
- Automate operator wage calculations.
- Monitor machine maintenance and breakdowns.
- Track government subsidy applications.
- Provide business analytics and operational insights.

## ⚙️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Express.js | Backend API and server |
| Prisma ORM | Database access and management |
| PostgreSQL | Relational database |

### Architecture

- Frontend: React
- Backend: Node.js + Express.js
- ORM: Prisma
- Database: PostgreSQL
- API Communication: REST APIs

## 🧩 Core Modules

1. Farmer and Field Management
2. Agricultural Equipment Management
3. Booking and Scheduling
4. Machine and Operator Allocation
5. Job Execution and Verification
6. Invoice and Payment Management
7. Operator Payroll Management
8. Maintenance and Inventory Management
9. Government Subsidy Tracking
10. Business Analytics Dashboard

## 🌟 Key Innovation Areas

- Intelligent machine scheduling with availability validation.
- Travel-time-aware resource allocation.
- Digital field measurement and job verification.
- Transparent operator payroll based on working hours.
- Government subsidy application tracking.
- Machine utilization and profitability analytics.

## 📁 Project Structure

```text
dharti-agri-rentals/
│
├── client/
├── server/
├── docs/
│   ├── 01-PROJECT-FOUNDATION.md
│   ├── 02-BUSINESS-REQUIREMENTS.md
│   ├── 03-USER-ROLES-AND-PERMISSIONS.md
│   ├── 04-SYSTEM-ARCHITECTURE.md
│   ├── 05-DATABASE-AND-API-DESIGN.md
│   ├── 06-UI-UX-DESIGN-SYSTEM.md
│   ├── 07-CORE-MODULES.md
│   ├── 08-ADVANCED-FEATURES.md
│   ├── 09-DEVELOPMENT-AND-TEAM-ALLOCATION.md
│   └── 10-TESTING-INTEGRATION-AND-DEMO.md
│
├── .gitignore
└── README.md
```

## 👨‍💻 Team 20

**Team Captain:** Rishabh M

**Team Members:** Ashwin K, Yalini Sri T

---

*Building smarter agricultural rental operations through technology.* 🌱

---

## 🚀 Foundation Setup & Developer Guide

### Prerequisites
- Node.js `v22+` and `npm`
- PostgreSQL running locally (default port `5432`)

### Environment Configuration
- Backend: copy `server/.env.example` to `server/.env` and set `DATABASE_URL` and `JWT_SECRET`.
- Frontend: copy `client/.env.example` to `client/.env` if overriding `VITE_API_BASE_URL` (defaults to `http://localhost:5000/api/v1`).

### Running Locally
```bash
# Backend
cd server
npm install
npx prisma generate
npx prisma migrate dev
npm run prisma:seed   # optional: seeds demo users, invoices, payments, maintenance, fuel, payroll & subsidies
npm run dev

# Frontend
cd client
npm install
npm run dev
```

### Verification Commands
```bash
# Prisma schema & migration check
cd server && npx prisma validate && npx prisma migrate status

# Backend tests (51 tests across 12 suites: Foundation + Phases B1–B8)
cd server && npm test

# Frontend production build
cd client && npm run build
```

### Shared Foundation Conventions
- **API Prefix:** `/api/v1` with standard `{ success, message, data, errors? }` responses (`server/src/utils/apiResponse.js`).
- **Auth & RBAC:** `authenticate` (`server/src/middleware/auth.middleware.js`), `authorize(...roles)` (`server/src/middleware/role.middleware.js`), and `authorizeSelfOrRoles` (`server/src/middleware/ownership.middleware.js`).
- **Validation & Errors:** Zod `validate({ body, params, query })` (`server/src/middleware/validate.middleware.js`), `AppError`, and centralized `errorHandler`.
- **Database:** Shared Prisma schema at `server/prisma/schema.prisma` using `server/src/config/prisma.js`.
- **Frontend UI:** Centralized plain CSS in `client/src/styles/` (no Tailwind CSS), shared components in `client/src/components/ui/` and `client/src/components/layout/`, and role navigation in `client/src/config/navigation.js`.

---

## 📦 Developer B Modules Implemented (`developer-B`)

| Phase | Module | Backend Base Route | Key Capabilities |
|---|---|---|---|
| **B1** | Invoice Management | `/api/v1/invoices` | Generate invoices from verified jobs, line items, historical rate snapshots, backend totals/taxes, printable view |
| **B2** | Payment Management | `/api/v1/payments` | Partial & full payments, idempotency protection, atomic balance updates (`$transaction`), receipt view |
| **B3** | Machinery Maintenance | `/api/v1/maintenance` | Maintenance scheduling, mechanic assignment, status lifecycle, machinery availability locking |
| **B4** | Fuel Management | `/api/v1/fuel` | Fuel purchase/usage logs, backend `totalCost` calculation, machinery & date filtering, summary reports |
| **B5** | Operator Payroll | `/api/v1/payroll` | Verified-hours wage calculation, eligible-job quick-fill, historical wage snapshots, Owner approve & pay workflow |
| **B6** | Subsidy Management | `/api/v1/subsidies` | Subsidy applications, distinct applied/approved/received tracking, PDF/image document uploads & authenticated viewer |
| **B7** | Business Analytics | `/api/v1/analytics` | Real DB-backed Owner & Manager dashboards, KPI cards, date/village/machinery/operator/job-status filters, Recharts |
| **B8** | Integration & Testing | `server/tests/` | End-to-end `B1 -> B7` integration suite, RBAC boundary tests, Prisma validation & production build checks |

### Role Permissions Overview (Developer B)
- **OWNER:** Full access across all financial & operational modules, plus exclusive approval/payment/wage configuration in **Payroll** and approve/reject/received transitions in **Subsidies**, and full **Owner Analytics Dashboard**.
- **MANAGER:** Manages **Invoices**, **Payments**, **Maintenance** scheduling, **Fuel** records, **Payroll** calculation, **Subsidy** creation/document uploads, and **Manager Analytics**.
- **OPERATOR:** Views own **Payroll** records and logs/views own **Fuel** entries.
- **FARMER:** Views own **Invoices**, **Payments**, and **Subsidy** applications.
- **MECHANIC:** Views assigned **Maintenance** jobs and updates maintenance progress/completion.

> For Developer A integration contracts and module details, see `docs/DEVELOPER-B-INTEGRATION.md`.