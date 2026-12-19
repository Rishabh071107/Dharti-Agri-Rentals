# 🌾 Dharti Agri Rentals

### Smart Agricultural Machinery Rental & Operations Management Platform

<p align="center">

**Digitizing Agricultural Machinery Rentals Through Intelligent Scheduling, Operational Management and Financial Visibility.**

</p>

<p align="center">

![React](https://img.shields.io/badge/React-2026-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-API-000000?style=for-the-badge&logo=express)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Frontend-646CFF?style=for-the-badge&logo=vite&logoColor=white)

</p>

---

## 📌 Table of Contents

1. [Project Overview](#-project-overview)
2. [Problem Statement](#-problem-statement)
3. [Our Solution](#-our-solution)
4. [Project Objectives](#-project-objectives)
5. [Key Features](#-key-features)
6. [User Roles and Access Control](#-user-roles-and-access-control)
7. [System Architecture](#-system-architecture)
8. [Technology Stack](#-technology-stack)
9. [Project Structure](#-project-structure)
10. [Core Business Modules](#-core-business-modules)
11. [Database Design](#-database-design)
12. [Application Workflow](#-application-workflow)
13. [API Architecture](#-api-architecture)
14. [Notification System](#-notification-system)
15. [Installation and Setup](#-installation-and-setup)
16. [Environment Configuration](#-environment-configuration)
17. [Database Setup](#-database-setup)
18. [Running the Application](#-running-the-application)
19. [Development Workflow](#-development-workflow)
20. [Security and Data Integrity](#-security-and-data-integrity)
21. [Testing and Validation](#-testing-and-validation)
22. [Future Enhancements](#-future-enhancements)
23. [Contributing](#-contributing)
24. [License](#-license)

---

# 🌱 Project Overview

**Dharti Agri Rentals** is a digital agricultural machinery rental and operations management platform designed to modernize the way agricultural equipment rental businesses operate.

Agricultural machinery rental businesses often manage farmer registrations, land records, equipment availability, bookings, operator assignments, field operations, invoices and payments using manual records, spreadsheets, phone calls and messaging applications.

This fragmented approach makes it difficult to coordinate machinery, avoid scheduling conflicts, monitor operational performance and maintain accurate financial records.

Dharti Agri Rentals provides a centralized platform that connects farmers, machinery rental businesses, managers and equipment operators through a unified digital ecosystem.

The platform enables businesses to manage their complete rental lifecycle, from farmer registration and booking requests to machinery allocation, job execution, billing and financial reporting.

It aims to improve operational efficiency, transparency, resource utilization and decision-making in agricultural machinery rental operations.

### Project Vision

To build an intelligent, accessible and scalable digital platform that simplifies agricultural machinery rental operations and empowers agricultural service providers through technology.

---

# 🚨 Problem Statement

Agricultural machinery rental businesses face several operational challenges.

### 1. Manual Booking Management

- Bookings are frequently received through phone calls and WhatsApp.
- Records are maintained in notebooks or spreadsheets.
- Booking information is difficult to retrieve.
- Duplicate or overlapping bookings can occur.

### 2. Machinery Scheduling Difficulties

- Machinery availability is difficult to track.
- Multiple farmers may request the same machinery.
- Operator availability and working shifts are not always considered.
- Travel time between agricultural fields is often overlooked.
- Maintenance schedules may conflict with existing bookings.

### 3. Farmer and Land Record Management

- Farmer information is scattered across multiple records.
- Registered land area and actual cultivated acreage may differ.
- Historical booking records are difficult to maintain.
- Manual data entry can result in inconsistent information.

### 4. Operational Tracking Issues

- Job progress is difficult to monitor.
- Operator working hours may be recorded manually.
- Completed work verification is not standardized.
- Business owners have limited visibility into daily operations.

### 5. Financial Management Challenges

- Invoice generation is often manual.
- Outstanding farmer payments are difficult to track.
- Partial payments can be difficult to reconcile.
- Operator payroll calculations require manual effort.
- Fuel and maintenance expenses are not always consolidated.

### 6. Lack of Centralized Business Visibility

- Owners cannot easily monitor overall business performance.
- Managers lack a unified operational view.
- Important updates may be missed.
- Historical reports are difficult to generate.

---

# 💡 Our Solution

Dharti Agri Rentals addresses these challenges through an integrated agricultural rental management ecosystem.

The platform brings together:

- Farmer and field management.
- Agricultural machinery inventory.
- Digital booking management.
- Intelligent scheduling recommendations.
- Operator assignment.
- Job execution and verification.
- Invoice generation and payment tracking.
- Maintenance and fuel management.
- Operator payroll management.
- Subsidy application tracking.
- Centralized notifications.
- Business analytics and reporting.

Rather than managing each operation independently, the platform connects the entire rental lifecycle.

### Core Workflow

```text
Farmer Registration
       |
       v
Field Registration
       |
       v
Machinery Booking Request
       |
       v
Booking Review
       |
       v
Scheduling Recommendations
       |
       v
Manager Approval
       |
       v
Machinery & Operator Allocation
       |
       v
Job Execution
       |
       v
Job Verification
       |
       v
Invoice Generation
       |
       v
Payment Collection
       |
       v
Financial Reports & Analytics
```

---

# 🎯 Project Objectives

1. Digitize agricultural machinery rental operations.
2. Eliminate fragmented manual booking records.
3. Improve machinery and operator utilization.
4. Reduce scheduling conflicts and double bookings.
5. Provide transparent farmer and field records.
6. Automate repetitive administrative processes.
7. Improve financial tracking and invoice management.
8. Simplify operator working-hour and payroll management.
9. Provide centralized operational notifications.
10. Enable data-driven business decisions.

---

# ✨ Key Features

## 1. Farmer Management

- Farmer registration and profile management.
- Contact information management.
- Farmer-specific booking history.
- Field registration and land records.
- Registered acreage tracking.
- Farmer account and payment history.
- Farmer-specific dashboard.

## 2. Agricultural Machinery Management

Manage agricultural equipment through a centralized inventory.

Supported machinery categories may include:

- Tractors.
- Rotavators.
- Seed drills.
- Combine harvesters.
- Straw reapers.
- Battery sprayers.
- Water pumps.
- Other agricultural equipment.

Features:

- Machinery registration.
- Category management.
- Equipment specifications.
- Rental rate configuration.
- Availability tracking.
- Machinery status management.
- Maintenance history.

## 3. Digital Booking Management

- Create and manage booking requests.
- Select agricultural machinery.
- Specify requested acreage.
- Select preferred service date and time.
- View booking status.
- Approve or reject booking requests.
- Reschedule and cancel bookings.
- Maintain booking history.

## 4. Intelligent Scheduling

The scheduling module helps managers coordinate agricultural machinery and operators.

Features:

- Machinery availability checking.
- Operator availability checking.
- Existing booking conflict detection.
- Operator shift validation.
- Travel-time consideration where supported by scheduling data.
- Maintenance availability checks.
- Scheduling recommendations.
- Manager approval of final allocations.

**Important:** Scheduling recommendations support management decisions. Final machinery and operator allocation remains subject to manager approval.

## 5. Job Execution and Verification

- Convert approved bookings into operational jobs.
- Assign machinery and operators.
- Track job status.
- Record actual completed acreage.
- Track operator working hours.
- Submit job completion evidence.
- Verify completed work.
- Maintain job execution history.

## 6. Invoice and Payment Management

- Generate invoices from completed and approved jobs.
- Maintain historical rental-rate snapshots.
- Track outstanding balances.
- Support partial and full payments.
- Maintain payment history.
- Track payment status.
- Generate payment receipts.
- View farmer-specific financial records.

Payment gateway integration can be introduced separately. Payment status must only be updated after an actual verified payment or authorized manual payment record.

## 7. Maintenance Management

- Record scheduled maintenance.
- Track completed maintenance.
- Monitor machinery availability.
- Maintain maintenance history.
- Identify equipment requiring servicing.
- Track maintenance-related operational interruptions.

## 8. Fuel Management

- Record fuel consumption.
- Track fuel expenses.
- Associate fuel records with machinery and operations.
- Monitor fuel usage.
- Support operational expense reporting.

## 9. Operator Payroll Management

- Record verified operator working hours.
- Configure hourly wage rates.
- Calculate payroll.
- Maintain payroll records.
- Track payroll approval.
- Record payment status.

## 10. Subsidy Management

- Record subsidy applications.
- Track application status.
- Maintain supporting documents.
- Monitor approved subsidy amounts.
- Track actual subsidy receipts separately.

Pending or approved subsidies must not be treated as received revenue.

## 11. Centralized Notification System

- Booking notifications.
- Scheduling updates.
- Operator assignment notifications.
- Job completion notifications.
- Invoice notifications.
- Payment notifications.
- Maintenance alerts.
- Payroll notifications.
- Subsidy application updates.
- Read/unread management.
- Role-based notification delivery.

## 12. Analytics and Reporting

Provide business insights based on actual application records.

Potential metrics:

- Total farmers.
- Total machinery.
- Active bookings.
- Completed jobs.
- Machinery utilization.
- Booking trends.
- Revenue.
- Outstanding payments.
- Maintenance expenses.
- Fuel expenses.
- Operator payroll.

Analytics must be calculated from actual database records rather than hardcoded demonstration values.

---

# 👥 User Roles and Access Control

The application uses role-based access control (RBAC).

| Role | Primary Responsibilities |
|---|---|
| OWNER | Business oversight, financial visibility, reports and administration |
| MANAGER | Daily operations, bookings, scheduling, allocations and approvals |
| OPERATOR | Assigned jobs, work execution and completion evidence |
| FARMER | Profile, fields, bookings, invoices and payment history |
| MECHANIC | Maintenance tasks and machinery service records, if enabled |

### OWNER

- Access business overview.
- Monitor operational performance.
- View financial summaries.
- Monitor revenue and outstanding dues.
- Review business reports.
- Manage business settings and users according to permissions.

### MANAGER

- Manage farmers and machinery.
- Review booking requests.
- Manage scheduling.
- Approve machinery and operator allocation.
- Monitor job execution.
- Verify completed jobs.
- Manage invoices and payment records.
- Coordinate maintenance and operational activities.

### OPERATOR

- View assigned jobs.
- View job details.
- Update job progress.
- Record working hours.
- Submit completion evidence.
- View relevant notifications.

### FARMER

- Manage personal profile.
- Register agricultural fields.
- Submit machinery booking requests.
- Track booking status.
- View assigned machinery and job updates.
- Access invoices.
- View payment history and outstanding dues.

### MECHANIC

Where enabled:

- View assigned maintenance work.
- Update maintenance progress.
- Record service information.
- Maintain equipment service history.

All role permissions must be enforced on the backend, not only through frontend navigation restrictions.

---

# 🏗️ System Architecture

Dharti Agri Rentals follows a **modular monolithic architecture**.

The backend is organized into independent business modules within a single application.

This architecture keeps development manageable while maintaining clear separation of responsibilities.

### High-Level Architecture

```text
                  CLIENT LAYER
              React + Vite Application
                         |
                         |
                  HTTP / REST API
                         |
                         v
                 EXPRESS BACKEND
                         |
        +----------------+----------------+
        |                |                |
        v                v                v
     Routes          Middleware       Validation
        |                |                |
        +----------------+----------------+
                         |
                         v
                    Controllers
                         |
                         v
                      Services
                         |
                         v
                  Prisma ORM Layer
                         |
                         v
                  PostgreSQL Database
```

### Architectural Responsibilities

| Layer | Responsibility |
|---|---|
| Frontend | User interface and interaction |
| Routes | API endpoint definitions |
| Middleware | Authentication, authorization and request processing |
| Validation | Request data validation |
| Controllers | HTTP request and response handling |
| Services | Business rules and operational logic |
| Prisma | Database access and ORM functionality |
| PostgreSQL | Persistent data storage |
| Config | Application and database configuration |

---

# 🛠️ Technology Stack

## Frontend

| Technology | Purpose |
|---|---|
| React | Component-based user interface |
| Vite | Development server and build tool |
| JavaScript | Frontend programming |
| React Router | Client-side routing |
| CSS | Centralized styling and responsive layouts |

## Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API development |
| Prisma ORM | Database access and schema management |
| PostgreSQL | Relational database |
| JWT | Authentication |
| bcrypt | Password hashing |
| Zod | Request validation, where integrated |

## Development Tools

- Git and GitHub for version control.
- Postman for API testing.
- VS Code / Antigravity for development.
- npm for package management.
- Prisma CLI for database management.

---

# 📁 Project Structure

The following is the intended high-level organization. Actual implementation may contain additional files and modules.

```text
dharti-agri-rentals/
│
├── client/
│   ├── public/
│   │
│   └── src/
│       ├── assets/
│       │
│       ├── components/
│       │   ├── common/
│       │   ├── layout/
│       │   ├── ui/
│       │   └── notifications/
│       │
│       ├── pages/
│       │   ├── auth/
│       │   ├── owner/
│       │   ├── manager/
│       │   ├── operator/
│       │   ├── farmer/
│       │   └── notifications/
│       │
│       ├── hooks/
│       ├── services/
│       ├── context/
│       ├── routes/
│       ├── styles/
│       ├── utils/
│       │
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   │
│   └── src/
│       ├── config/
│       │
│       ├── modules/
│       │   ├── auth/
│       │   ├── farmers/
│       │   ├── fields/
│       │   ├── machinery/
│       │   ├── bookings/
│       │   ├── scheduling/
│       │   ├── jobs/
│       │   ├── invoices/
│       │   ├── payments/
│       │   ├── maintenance/
│       │   ├── fuel/
│       │   ├── payroll/
│       │   ├── subsidies/
│       │   └── notifications/
│       │
│       ├── middlewares/
│       ├── utils/
│       ├── app.js
│       └── server.js
│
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
├── README.md
├── foundations.md
└── .gitignore
```

---

# 🧩 Core Business Modules

The platform is divided into interconnected business modules.

| Module | Primary Function |
|---|---|
| Authentication | Registration, login and identity verification |
| Farmer Management | Farmer profiles and records |
| Field Management | Land and acreage information |
| Machinery Management | Equipment inventory and availability |
| Booking Management | Booking requests and status |
| Scheduling | Resource allocation recommendations |
| Job Management | Execution and verification |
| Invoice Management | Billing and invoice generation |
| Payment Management | Payment collection and tracking |
| Maintenance | Machinery servicing |
| Fuel Management | Fuel usage and expenses |
| Payroll | Operator compensation |
| Subsidy Management | Subsidy applications and tracking |
| Notifications | Centralized event notifications |
| Analytics | Business reporting and insights |

---

# 🗄️ Database Design

The application uses PostgreSQL as its relational database, with Prisma ORM managing the database schema and application-level data access.

### Main Entities

| Entity | Purpose |
|---|---|
| User | Authentication and role information |
| FarmerProfile | Farmer-specific information |
| FarmerField | Registered agricultural fields |
| MachineryCategory | Machinery classification |
| Machinery | Equipment inventory |
| Booking | Farmer booking requests |
| Job | Actual operational work |
| OperatorProfile | Operator-specific information |
| Invoice | Billing records |
| InvoiceItem | Individual invoice charges |
| Payment | Payment transactions |
| MaintenanceRecord | Machinery servicing |
| FuelRecord | Fuel usage |
| PayrollRecord | Payroll summary |
| PayrollItem | Individual payroll entries |
| SubsidyApplication | Subsidy application tracking |
| Notification | User-specific notifications |
| AuditLog | Important system activity history |

### Important Data Integrity Principles

**Booking, Job and Invoice are separate entities.**

- Booking represents what the farmer requested.
- Job represents what the business actually performed.
- Invoice represents what the business charges.

**Acreage must remain accurate.**

- Registered field area.
- Requested booking acreage.
- Actual completed acreage.

These values must remain separate and must not overwrite one another.

**Scheduling conflict detection**

A time overlap exists when:

```javascript
existingStart < newEnd &&
existingEnd > newStart
```

Scheduling must consider the assigned machinery, operator availability, working shifts, travel time, buffers and maintenance constraints as supported by the implementation.

**Financial integrity**

- Historical rental rates must be preserved in invoice snapshots.
- Payroll is based on verified working hours and configured wages.
- Approved subsidy and received subsidy amounts must remain separate.
- Payment status must reflect verified payment records.

---

# 🔄 Application Workflow

### 1. Farmer Onboarding

Farmer registers and maintains their profile and agricultural field information.

### 2. Booking Creation

Farmer submits a machinery rental request with the requested acreage and preferred service schedule.

### 3. Booking Review

Manager reviews the request and checks the required resources.

### 4. Scheduling

The platform provides scheduling recommendations based on machinery and operator availability.

### 5. Allocation Approval

Manager approves the final machinery and operator assignment.

### 6. Job Execution

Operator performs the agricultural service and records actual work information.

### 7. Verification

Manager verifies completed work and supporting evidence.

### 8. Billing

The system generates an invoice based on verified work and applicable historical rental rates.

### 9. Payment

Farmer payments are recorded and outstanding balances are updated.

### 10. Business Reporting

Owners and managers monitor operational and financial performance.

---

# 🔌 API Architecture

The backend exposes RESTful API endpoints.

Illustrative endpoint organization:

| Module | Endpoint | Method | Purpose |
|---|---|---|---|
| Auth | `/api/auth/login` | POST | Login |
| Auth | `/api/auth/register` | POST | Registration |
| Farmers | `/api/farmers` | GET | List farmers |
| Farmers | `/api/farmers` | POST | Create farmer |
| Machinery | `/api/machinery` | GET | List machinery |
| Bookings | `/api/bookings` | POST | Create booking |
| Bookings | `/api/bookings` | GET | Retrieve bookings |
| Jobs | `/api/jobs` | GET | Retrieve jobs |
| Invoices | `/api/invoices` | GET | Retrieve invoices |
| Payments | `/api/payments` | POST | Record payment |
| Notifications | `/api/notifications` | GET | Retrieve notifications |
| Notifications | `/api/notifications/unread-count` | GET | Unread count |

These are intended endpoint examples; verify actual implemented routes before relying on them.

### Standard API Response Format

Successful response:

```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "id": "booking-id",
    "status": "PENDING"
  }
}
```

Error response:

```json
{
  "success": false,
  "message": "Unable to create booking",
  "errors": []
}
```

---

# 🔔 Notification System

The centralized notification system keeps users informed about important business events.

### Notification Categories

- Booking
- Scheduling
- Job
- Invoice
- Payment
- Maintenance
- Fuel
- Payroll
- Subsidy
- System

### Notification Capabilities

- Role-based notification delivery.
- Notification dropdown in the application navbar.
- Dedicated notifications page.
- Unread notification count.
- Read/unread status.
- Mark individual notifications as read.
- Mark all notifications as read.
- Navigation to relevant application pages.
- Pagination and filtering.

Notification access must be restricted to the authenticated recipient.

---

# ⚙️ Installation and Setup

Follow these instructions to run the project locally.

## Prerequisites

Install the following:

- Node.js (use a version compatible with the project's dependencies).
- npm.
- PostgreSQL.
- Git.
- A code editor such as VS Code.

Verify installation:

```bash
node -v
npm -v
git --version
```

## 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd dharti-agri-rentals
```

Replace the repository URL with the actual Git repository URL.

## 2. Install Frontend Dependencies

```bash
cd client
npm install
```

## 3. Install Backend Dependencies

Open another terminal:

```bash
cd server
npm install
```

---

# 🔐 Environment Configuration

Create a `.env` file inside the `server` directory.

Example:

```env
# Application
PORT=5000
NODE_ENV=development

# Database
DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/dharti_agri_rentals?schema=public"

# Authentication
JWT_SECRET="replace_with_a_secure_secret"
JWT_EXPIRES_IN="1h"

# Frontend
CLIENT_URL="http://localhost:5173"
```

If the frontend requires environment variables, create `client/.env` as appropriate:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### Security Notes

- Never commit `.env` files.
- Never expose database credentials in frontend code.
- Use strong authentication secrets.
- Configure production environment variables separately.
- Do not use real credentials in screenshots or documentation.

---

# 🗃️ Database Setup

Ensure PostgreSQL is running and create the project database.

Example:

```sql
CREATE DATABASE dharti_agri_rentals;
```

From the server directory, configure Prisma:

```bash
npx prisma validate
```

Generate Prisma Client:

```bash
npx prisma generate
```

Apply existing migrations:

```bash
npx prisma migrate dev
```

For an already initialized database with existing migrations, use the appropriate migration workflow rather than creating duplicate migrations.

Explore database records:

```bash
npx prisma studio
```

**Important:** Never use `prisma migrate reset` on a database containing data you need to preserve.

---

# ▶️ Running the Application

## Start Backend

```bash
cd server
npm run dev
```

If the project uses a different development script, check `server/package.json`.

Example backend URL:

```text
http://localhost:5000
```

## Start Frontend

```bash
cd client
npm run dev
```

Example frontend URL:

```text
http://localhost:5173
```

Open the frontend URL in your browser.

---

# 🌿 Development Workflow

The project uses Git-based collaborative development.

### Branch Strategy

```text
main
 |
 |---------------------|
 |                     |
developer-A        developer-B
 |                     |
 |                     |
Core Operations     Finance & Administration
 |                     |
 |---------------------|
          |
       Integration
          |
         main
```

### Development Guidelines

- `main` contains the integrated application.
- Developers work on their assigned branches.
- Shared database schema and API contracts must be coordinated.
- Integration should be performed incrementally.
- Resolve conflicts carefully.
- Validate the application after integration.

### Suggested Commit Convention

```text
feat: add farmer management
fix: resolve booking validation issue
refactor: improve scheduling service
docs: update project documentation
test: add payment service tests
chore: update dependencies
```

### Git Commands

Create a branch:

```bash
git checkout -b feature/your-feature
```

Stage changes:

```bash
git add .
```

Commit:

```bash
git commit -m "feat: implement feature"
```

Push:

```bash
git push origin feature/your-feature
```

---

# 🔒 Security and Data Integrity

Security and data consistency are essential because the application handles farmer information, operational records and financial transactions.

### Authentication

- Secure password hashing.
- JWT-based authentication where implemented.
- Protected API endpoints.
- Secure token handling.

### Authorization

- Backend role verification.
- User-specific resource access.
- Restricted financial and administrative operations.
- Prevention of unauthorized record access.

### Database Integrity

- Proper relational constraints.
- Foreign key relationships.
- Unique constraints.
- Validated input data.
- Transaction handling for critical operations.

### Business Integrity

- Prevent duplicate machinery allocation.
- Validate operator availability.
- Preserve historical invoice rates.
- Separate booking, job and invoice records.
- Verify payment records before updating payment status.
- Keep subsidy approval separate from actual receipt.

---

# 🧪 Testing and Validation

The application should be validated across frontend, backend and database layers.

### Backend Testing

- Authentication and authorization.
- API request validation.
- Booking creation.
- Scheduling conflict detection.
- Job execution and verification.
- Invoice calculations.
- Payment records.
- Notification ownership.
- Database constraints.

### Frontend Testing

- Dashboard rendering.
- Form validation.
- Navigation.
- Role-specific pages.
- API error handling.
- Loading and empty states.
- Responsive layouts.

### Integration Testing

- Farmer booking to manager approval.
- Manager allocation to operator job.
- Job verification to invoice generation.
- Invoice to payment collection.
- Business events to notifications.

### Validation Commands

```bash
# Prisma schema validation
npx prisma validate

# Prisma client generation
npx prisma generate

# Frontend production build
npm run build
```

Run these commands from the relevant project directory.

---

# 🚀 Future Enhancements

Potential future improvements include:

### AI-Powered Features

- Intelligent machinery demand forecasting.
- Predictive machinery maintenance.
- Automated scheduling recommendations.
- Agricultural demand pattern analysis.
- Operational performance insights.

### Geospatial Features

- Agricultural field mapping.
- Machinery location tracking.
- Travel distance estimation.
- Geographic service coverage visualization.

### Financial Enhancements

- Online payment gateway integration.
- Automated payment reconciliation.
- Advanced financial reporting.
- Revenue forecasting.

### Communication Enhancements

- SMS notifications.
- WhatsApp Business integration.
- Email notifications.
- Mobile application support.

### Advanced Analytics

- Machinery utilization trends.
- Seasonal demand analysis.
- Operator productivity.
- Farmer service history.
- Business profitability analysis.

These are future possibilities, not claims of currently implemented functionality.

---

# 🤝 Contributing

Contributions are welcome.

To contribute:

1. Fork or clone the repository.
2. Create a feature branch.
3. Follow the existing project architecture.
4. Implement the required functionality.
5. Test your changes.
6. Commit your work using meaningful commit messages.
7. Submit a pull request for review.

Ensure that new features do not break existing business workflows.

---

# 📄 License

License information should be added once the project owner selects and approves a license.

Until then, all rights are reserved by the project owner, and no open-source reuse permissions are implied.

---

# 🌾 Dharti Agri Rentals

**Transforming Agricultural Machinery Rentals Through Digital Innovation.**

A unified platform connecting farmers, machinery, operators and agricultural service businesses through intelligent operational management.

<p align="center">

**Built with technology. Designed for agricultural operations.**

</p>