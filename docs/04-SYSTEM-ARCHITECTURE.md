# Dharti Agri Rentals — System Architecture

## 1. Document Purpose

This document defines the technical architecture of Dharti Agri Rentals.

It establishes:

- Overall application architecture.
- Frontend and backend architecture.
- Database architecture.
- Authentication and authorization architecture.
- Backend module boundaries.
- API communication standards.
- Shared development conventions.
- Developer A and Developer B ownership.
- Git branching and integration strategy.
- Security, scalability and deployment considerations.

This document must be followed by all developers and AI coding agents working on the project.

### Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React |
| Frontend tooling | Vite |
| Backend | Node.js + Express |
| ORM | Prisma |
| Database | PostgreSQL |
| Authentication | JWT |
| Password hashing | bcrypt |
| Validation | Zod |
| State management | Zustand |
| Routing | React Router |
| Charts | Recharts |
| Icons | Lucide React |
| Styling | Centralized plain CSS |

**Important:** Tailwind CSS must not be introduced. All styling must follow `06-UI-UX-DESIGN-SYSTEM.md`.

---

## 2. Architectural Approach

Dharti Agri Rentals will use a **Modular Monolith Architecture**.

The application will have:

- One React frontend.
- One Express backend.
- One PostgreSQL database.
- One shared Prisma schema.
- Clearly separated backend business modules.
- Shared authentication and authorization infrastructure.

We will not use microservices for this hackathon project.

### Why Modular Monolith?

A modular monolith provides:

1. Simpler development and deployment.
2. Easier integration between modules.
3. Shared database transactions.
4. Less infrastructure complexity.
5. Clear separation of business responsibilities.
6. Faster development during the hackathon.
7. Easier debugging and testing.

Although the backend runs as one application, its modules must remain logically independent.

---

## 3. High-Level Architecture

```text
                    USERS
                      |
       +--------------+--------------+
       |              |              |
     OWNER          MANAGER        FARMER
       |              |              |
       +--------------+--------------+
                      |
                  OPERATOR
                      |
                      v
             REACT FRONTEND
                (Vite)
                      |
               React Router
                      |
             Authentication Store
                      |
               API Service Layer
                      |
                 REST API
                      |
              EXPRESS BACKEND
                      |
          Authentication Middleware
                      |
           Role Authorization Layer
                      |
             Request Validation
                      |
             MODULE ROUTER LAYER
                      |
       +--------------+----------------+
       |              |                |
   Operations       Finance         Analytics
       |              |                |
  Farmers         Invoices          Dashboard
  Fields          Payments          Reports
  Machinery       Payroll           Statistics
  Bookings        Subsidies
  Scheduling      Fuel
  Jobs            Maintenance
       |              |                |
       +--------------+----------------+
                      |
                 PRISMA ORM
                      |
                 POSTGRESQL
```

The frontend communicates with the backend using REST APIs over HTTP.

The backend handles authentication, authorization, validation, business logic and database operations.

Prisma acts as the database access layer between Express services and PostgreSQL.

---

## 4. Repository Architecture

The repository must follow a consistent structure.

```text
dharti-agri-rentals/
│
├── README.md
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── layout/
│   │   │   └── shared/
│   │   │
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── farmers/
│   │   │   ├── fields/
│   │   │   ├── machinery/
│   │   │   ├── bookings/
│   │   │   ├── scheduling/
│   │   │   ├── jobs/
│   │   │   ├── invoices/
│   │   │   ├── payments/
│   │   │   ├── maintenance/
│   │   │   ├── fuel/
│   │   │   ├── payroll/
│   │   │   ├── subsidies/
│   │   │   └── analytics/
│   │   │
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── stores/
│   │   ├── hooks/
│   │   ├── utils/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── package.json
│
├── server/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.js
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── farmers/
│   │   │   ├── fields/
│   │   │   ├── machinery/
│   │   │   ├── bookings/
│   │   │   ├── scheduling/
│   │   │   ├── jobs/
│   │   │   ├── invoices/
│   │   │   ├── payments/
│   │   │   ├── maintenance/
│   │   │   ├── fuel/
│   │   │   ├── payroll/
│   │   │   ├── subsidies/
│   │   │   └── analytics/
│   │   │
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   │
│   └── package.json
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
│   ├── 10-TESTING-INTEGRATION-AND-DEMO.md
│   ├── foundations.md
│   ├── developer-A-plan.md
│   └── developer-B-plan.md
│
└── .gitignore
```

The structure is a reference architecture. The AI coding agent may refine individual filenames to match the existing implementation, but it must preserve the separation of responsibilities.

---

## 5. Frontend Architecture

The frontend uses React with Vite.

### 5.1 Component organization

The frontend must use reusable components instead of duplicating UI across pages.

**Shared components:**

```text
components/
  ui/
    Button.jsx
    Input.jsx
    Select.jsx
    Badge.jsx
    Card.jsx
    Modal.jsx
    Table.jsx
    Loader.jsx
    EmptyState.jsx

  layout/
    AppLayout.jsx
    Sidebar.jsx
    Topbar.jsx
    PageHeader.jsx

  shared/
    ConfirmDialog.jsx
    SearchBar.jsx
    Pagination.jsx
    StatusBadge.jsx
```

These components are examples. Implement them according to actual requirements.

### 5.2 Feature-based frontend modules

Each feature should keep its own pages, components and API functions together.

Example:

```text
features/
  farmers/
    components/
    pages/
    farmerApi.js
    farmerUtils.js
    farmerConstants.js
```

The same convention should be followed for other feature modules.

### 5.3 Routing

React Router will manage frontend navigation.

Example route structure:

```text
/login

/owner/dashboard
/owner/farmers
/owner/machinery
/owner/finance
/owner/analytics

/manager/dashboard
/manager/bookings
/manager/scheduling
/manager/jobs
/manager/farmers
/manager/machinery

/operator/dashboard
/operator/jobs
/operator/jobs/:jobId

/farmer/dashboard
/farmer/fields
/farmer/bookings
/farmer/invoices
/farmer/profile

/mechanic/dashboard
/mechanic/maintenance
/mechanic/machinery
```

Route access must be role-aware.

Hiding a navigation item is not sufficient authorization. The backend must independently enforce permissions.

### 5.4 State management

Use Zustand for shared client-side state where necessary.

Recommended shared stores:

- Authentication store.
- User/session store.
- Language preference store.
- UI state store where required.

Do not place every local form value into global state.

Use component state for local form inputs and temporary UI interactions.

### 5.5 API service layer

Frontend components must not directly duplicate HTTP request logic.

Use centralized API services.

Example:

```text
services/
  apiClient.js
  authService.js
```

Feature-specific API functions should remain within their feature modules.

Example:

```javascript
export const getFarmers = async () => {
  const response = await apiClient.get("/farmers");
  return response.data;
};
```

The actual implementation must follow the chosen API response contract.

### 5.6 Styling architecture

All styles must use centralized plain CSS.

Recommended structure:

```text
styles/
  variables.css
  global.css
  typography.css
  layout.css
  utilities.css
```

Feature-specific styles can be kept alongside feature components.

Requirements:

- Reuse CSS variables.
- Avoid duplicated global styles.
- Maintain responsive layouts.
- Use shared typography and spacing.
- Follow the established design system.
- Avoid inline styles for complex layouts.

---

## 6. Backend Architecture

The backend uses Node.js and Express.

The backend must follow a layered architecture:

```text
Client Request
      |
      v
Express Route
      |
      v
Authentication Middleware
      |
      v
Authorization Middleware
      |
      v
Validation Middleware
      |
      v
Controller
      |
      v
Service
      |
      v
Prisma ORM
      |
      v
PostgreSQL
```

### 6.1 Route layer

The route layer defines API endpoints and attaches the appropriate middleware.

Example:

```javascript
router.get(
  "/",
  authenticate,
  authorize("OWNER", "MANAGER"),
  farmerController.getFarmers
);
```

### 6.2 Controller layer

Controllers must:

- Read validated request data.
- Call the appropriate service.
- Return consistent responses.
- Avoid embedding complex business logic.

### 6.3 Service layer

Services contain business logic.

Examples:

- Farmer creation.
- Booking approval.
- Machinery allocation.
- Scheduling conflict detection.
- Job verification.
- Invoice calculation.
- Payment balance calculation.
- Payroll calculation.

Important calculations must be performed in the backend, not trusted from frontend input.

### 6.4 Validation layer

Use Zod for request validation.

Validate:

- Request body.
- Query parameters.
- URL parameters.
- Numeric ranges.
- Dates.
- Required fields.
- Allowed status transitions.
- User-provided identifiers.

Do not trust client-submitted role IDs, ownership IDs or financial totals.

### 6.5 Middleware layer

Recommended middleware:

```text
middleware/
  authenticate.js
  authorize.js
  errorHandler.js
  notFound.js
  validateRequest.js
```

Additional middleware may be introduced when required.

---

## 7. Backend Module Architecture

Each backend module must have a clearly defined responsibility.

Recommended module structure:

```text
modules/
  farmers/
    farmer.routes.js
    farmer.controller.js
    farmer.service.js
    farmer.validation.js

  bookings/
    booking.routes.js
    booking.controller.js
    booking.service.js
    booking.validation.js
```

A module may contain additional files when needed, such as repositories, constants or tests.

### Module responsibilities

| Module | Responsibility | Owner |
|---|---|---|
| Auth | Login, registration, JWT | Foundation |
| Farmers | Farmer profiles | Developer A |
| Fields | Farmer field records | Developer A |
| Machinery | Fleet records and rates | Developer A |
| Bookings | Farmer booking requests | Developer A |
| Scheduling | Allocation and conflict prevention | Developer A |
| Jobs | Job execution and verification | Developer A |
| Invoices | Invoice generation | Developer B |
| Payments | Payments and outstanding dues | Developer B |
| Maintenance | Maintenance records | Developer B |
| Fuel | Fuel and operational expenses | Developer B |
| Payroll | Operator wage calculation | Developer B |
| Subsidies | Subsidy application tracking | Developer B |
| Analytics | Business reports and dashboards | Developer B |

**Ownership rule:** A developer must not independently recreate a module owned by the other developer.

---

## 8. Shared Authentication and RBAC Architecture

Authentication and basic RBAC must be completed during the foundation work on `main`.

The two developer branches must reuse this implementation.

### 8.1 User roles

```text
OWNER
MANAGER
OPERATOR
FARMER
MECHANIC
```

### 8.2 Authentication flow

```text
User enters credentials
          |
          v
Frontend sends login request
          |
          v
Express authentication route
          |
          v
Find user in PostgreSQL
          |
          v
Compare password using bcrypt
          |
      Valid credentials?
          |
      +---+---+
      |       |
     No      Yes
      |       |
      v       v
    Error   Generate JWT
              |
              v
       Return session response
              |
              v
       Frontend stores session
              |
              v
       Access protected routes
```

The exact token storage strategy must be selected and implemented during the foundation phase. Prefer secure, HTTP-only cookies when the deployment and frontend/backend origin arrangement supports them. If another approach is selected, document its security implications.

### 8.3 Backend authorization

Every protected API must verify:

1. User authentication.
2. User role.
3. Resource-level permission.
4. Resource ownership where applicable.

Example:

- A FARMER can access their own bookings.
- A FARMER cannot access another farmer's invoices.
- An OPERATOR can access assigned jobs.
- A MANAGER can manage operational records within their permissions.
- An OWNER can access permitted business-wide reports.

### 8.4 Shared implementation

The foundation must provide:

- User model.
- Role definitions.
- Password hashing.
- JWT creation and verification.
- Authentication middleware.
- Role authorization middleware.
- Resource ownership checks.
- Shared frontend authentication state.
- Protected route infrastructure.

Developer A and Developer B must extend these mechanisms rather than replacing them.

---

## 9. Database Architecture

PostgreSQL is the primary database.

Prisma is the only standard database access layer for application modules.

### 9.1 Shared Prisma schema

There must be one shared Prisma schema:

```text
server/prisma/schema.prisma
```

Both developers work with this same schema through their own Git branches.

Do not create separate databases or separate Prisma schemas for Developer A and Developer B.

### 9.2 Core domain relationships

```text
User
 |
 +---- FarmerProfile
 |         |
 |         +---- FarmerField
 |         |
 |         +---- Booking
 |                  |
 |                  +---- Job
 |                         |
 |                         +---- Invoice
 |                                  |
 |                                  +---- Payment
 |
 +---- OperatorProfile
           |
           +---- Assigned Jobs
           |
           +---- Payroll Records

Machinery
 |
 +---- Booking / Job Allocations
 |
 +---- Maintenance Records
 |
 +---- Fuel Records

Machinery Purchase
 |
 +---- Subsidy Application
```

This is a conceptual relationship diagram. Exact cardinalities and foreign keys must be defined in `05-DATABASE-AND-API-DESIGN.md` and the Prisma schema.

### 9.3 Important database rules

- Use primary keys and foreign keys consistently.
- Use appropriate unique constraints.
- Use indexes for frequently queried fields.
- Use timestamps for important business records.
- Use decimal types for financial values.
- Preserve historical pricing.
- Use transactions for operations involving multiple related records.
- Validate status transitions.
- Preserve important financial and operational history.

### 9.4 Important domain separation

The following entities must remain separate:

**Booking:** What the farmer requested.

**Job:** What the business actually performed.

**Invoice:** What the business charges for the completed service.

The following area values must also remain separate:

- Registered field area.
- Requested acreage.
- Actual completed acreage.

Never overwrite one with another.

---

## 10. API Architecture

All APIs must use a common versioned base path:

```text
/api/v1
```

Example API structure:

```text
/api/v1/auth
/api/v1/farmers
/api/v1/fields
/api/v1/machinery
/api/v1/bookings
/api/v1/scheduling
/api/v1/jobs
/api/v1/invoices
/api/v1/payments
/api/v1/maintenance
/api/v1/fuel
/api/v1/payroll
/api/v1/subsidies
/api/v1/analytics
```

### 10.1 API conventions

Use appropriate HTTP methods:

| Method | Purpose |
|---|---|
| GET | Retrieve data |
| POST | Create data or trigger an operation |
| PATCH | Partially update data |
| PUT | Replace a resource when appropriate |
| DELETE | Delete a resource when business rules permit |

Use meaningful HTTP status codes.

Examples:

- `200` — Successful request.
- `201` — Resource created.
- `400` — Invalid request.
- `401` — Authentication required.
- `403` — Permission denied.
- `404` — Resource not found.
- `409` — Business conflict.
- `422` — Validation failure, if used consistently.
- `500` — Unexpected server error.

### 10.2 Standard response format

Success response example:

```json
{
  "success": true,
  "message": "Farmer retrieved successfully",
  "data": {
    "id": "farmer_id",
    "name": "Example Farmer"
  }
}
```

Error response example:

```json
{
  "success": false,
  "message": "You are not authorized to access this resource",
  "error": {
    "code": "FORBIDDEN"
  }
}
```

Paginated response example:

```json
{
  "success": true,
  "message": "Farmers retrieved successfully",
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "totalPages": 5
  }
}
```

All modules must follow the same response conventions.

The exact fields may be refined during foundation implementation, but the contract must be documented and shared before parallel feature development.

---

## 11. Critical Business Logic Architecture

Business rules must be implemented in backend services.

### 11.1 Scheduling conflict prevention

Before assigning machinery or operators, the scheduling service must validate:

- Machinery compatibility.
- Machinery availability.
- Operator availability.
- Operator working shifts.
- Existing job assignments.
- Travel time.
- Scheduling buffers.
- Maintenance unavailability.

Overlap condition:

```text
existingStart < newEnd
AND
existingEnd > newStart
```

The system must reject conflicting allocations.

Use database transactions and appropriate concurrency protection to prevent two simultaneous requests from allocating the same resource.

### 11.2 Invoice calculation

Invoice calculations must use verified job information and the applicable historical rate.

Changing a machinery rental rate must not modify already generated invoices.

### 11.3 Payment calculation

```text
Outstanding Balance =
Invoice Total - Valid Recorded Payments
```

Partial payments must be supported.

### 11.4 Operator payroll

```text
Operator Wages =
Verified Working Hours × Configured Hourly Wage
```

Only verified work hours should contribute to payable wages.

### 11.5 Subsidy tracking

The application must distinguish:

- Estimated subsidy.
- Approved subsidy.
- Received subsidy.

Pending applications must not be treated as received income.

### 11.6 Agricultural area units

Area measurements must retain their units.

Do not assume that regional units such as bigha have one universal conversion value.

Use configured regional conversion rules when conversion is required.

---

## 12. Developer A and Developer B Architecture

The project uses a foundation-first parallel development strategy.

### 12.1 Development sequence

```text
                 MAIN BRANCH
                      |
                      v
             FOUNDATION IMPLEMENTATION
                      |
            +---------+---------+
            |                   |
            v                   v
           F1                  F2
            |                   |
            +---------+---------+
                      |
                     F3
                      |
                     F4
                      |
                      v
             FOUNDATION APPROVED
                      |
             +--------+--------+
             |                 |
             v                 v
        DEVELOPER-A        DEVELOPER-B
             |                 |
        8 PHASES            8 PHASES
             |                 |
             +--------+--------+
                      |
                      v
               INTEGRATION
                      |
                      v
                  MAIN
                      |
                      v
              FINAL TESTING
```

### 12.2 Foundation ownership

All common infrastructure must be implemented on `main` before developer branches are created.

Foundation includes:

- Repository setup.
- React and Express setup.
- PostgreSQL and Prisma configuration.
- Initial shared database schema.
- Authentication.
- Basic RBAC.
- Shared API conventions.
- Shared application layout.
- Reusable UI components.
- Centralized CSS variables.

See `foundations.md`.

### 12.3 Developer A ownership

Developer A owns:

1. Farmer management.
2. Field management.
3. Machinery management.
4. Booking management.
5. Intelligent scheduling.
6. Job creation and operator assignment.
7. Job execution and verification.
8. Operational integration and stabilization.

See `developer-A-plan.md`.

### 12.4 Developer B ownership

Developer B owns:

1. Invoice management.
2. Payment and farmer dues.
3. Maintenance management.
4. Fuel and operational expenses.
5. Operator payroll.
6. Agricultural subsidy tracking.
7. Owner and Manager analytics.
8. Finance integration and stabilization.

See `developer-B-plan.md`.

### 12.5 Shared module rules

Both developers must:

- Use the same database.
- Use the same Prisma schema.
- Reuse authentication and RBAC.
- Follow shared API contracts.
- Reuse common UI components.
- Follow centralized CSS conventions.
- Avoid duplicate domain models.
- Coordinate changes to shared database models.
- Keep module boundaries clear.

Developer B must consume verified job information from Developer A's job module. Developer B must not create a separate job execution system.

---

## 13. Phase Approval and AI Agent Execution Rules

All AI coding agents must follow strict phase-based development.

### 13.1 One phase at a time

The agent must execute only the phase explicitly authorized by the user.

After finishing the current phase, it must stop.

### 13.2 Mandatory completion report

The agent must report:

- Phase completed.
- Features implemented.
- Files created.
- Files modified.
- Database changes.
- API endpoints added or modified.
- Tests executed.
- Test results.
- Build results.
- Git commit hashes.
- Outstanding issues.

### 13.3 Explicit approval

The agent must wait for user approval before proceeding.

Examples:

```text
Approved, proceed to Phase 2.
```

```text
Fix the reported issue before moving to Phase 2.
```

The agent must not interpret silence or a successful build as permission to continue.

### 13.4 Commit requirements

The project must have at least 40 meaningful commits.

Recommended target:

- Developer A: at least 24 meaningful commits.
- Developer B: at least 24 meaningful commits.
- Foundation work: additional commits.

The target is 48 or more meaningful commits overall.

Commits must represent actual implementation, testing, refactoring or documentation work.

Empty commits and artificial commit splitting are prohibited.

---

## 14. Git Branching and Integration Strategy

### 14.1 Main branch

`main` contains:

- Approved foundation.
- Integrated application.
- Stable and tested code.

Foundation work must be completed and committed on `main`.

### 14.2 Developer branches

After foundation approval:

```bash
git checkout main
git pull origin main

git checkout -b developer-A
git push -u origin developer-A

git checkout main
git checkout -b developer-B
git push -u origin developer-B
```

Both branches must originate from the same foundation commit.

### 14.3 Development rules

- Developer A commits only to `developer-A`.
- Developer B commits only to `developer-B`.
- Do not push directly to `main` during parallel feature development.
- Push completed phase work to the assigned branch.
- Keep commits descriptive.
- Test before pushing.
- Communicate shared schema changes.
- Avoid changing files owned by the other developer without coordination.

### 14.4 Integration

Merge changes through pull requests.

Recommended integration sequence:

1. Verify foundation is unchanged.
2. Review Developer A's operational APIs and schema changes.
3. Review Developer B's finance and support APIs and schema changes.
4. Coordinate shared Prisma schema changes.
5. Resolve merge conflicts.
6. Run Prisma validation and migrations.
7. Run backend tests.
8. Run frontend build.
9. Run integration tests.
10. Merge approved changes into `main`.

Do not blindly overwrite one developer's changes when resolving conflicts.

### 14.5 Database migration coordination

Because both developers work with the same Prisma schema:

- Each developer must create migrations for their actual schema changes.
- Migration names must be descriptive.
- Never edit an already-applied shared migration to change its meaning.
- Review migration order during integration.
- Resolve conflicts by reconciling the schema and creating new migrations where necessary.
- Test migrations against the integration database before final deployment.

---

## 15. Security Architecture

Security must be enforced at the backend.

Requirements:

- Password hashing using bcrypt.
- JWT verification.
- Role-based authorization.
- Resource ownership validation.
- Input validation.
- Secure environment variables.
- Safe error handling.
- CORS configuration.
- Appropriate request size limits.
- Protection against unauthorized record access.
- Audit history for important financial and operational actions.

Never:

- Store plaintext passwords.
- Expose secret keys in frontend code.
- Trust a role supplied by the frontend.
- Trust client-calculated financial totals.
- Allow farmers to access other farmers' private records.
- Allow operators to execute unassigned jobs.
- Expose sensitive information through error messages.

---

## 16. Environment Configuration

Keep environment variables separate for client and server.

Example backend environment:

```env
PORT=5000
NODE_ENV=development

DATABASE_URL=your_postgresql_connection_string

JWT_SECRET=your_secure_secret
JWT_EXPIRES_IN=1d

CLIENT_URL=http://localhost:5173
```

Example frontend environment:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Rules:

- Never commit `.env`.
- Provide `.env.example` with placeholder values.
- Do not expose backend secrets using Vite environment variables.
- Validate required environment variables at backend startup.
- Use separate configuration for development and production.

---

## 17. Error Handling and Logging

The backend must use centralized error handling.

Expected error categories:

- Authentication errors.
- Authorization errors.
- Validation errors.
- Resource-not-found errors.
- Business-rule conflicts.
- Database errors.
- Unexpected server errors.

The API must return consistent error responses.

Do not expose database stack traces, secret values or internal implementation details to users.

Use useful development logs while keeping production logging safe.

Important business actions should have an audit trail where appropriate, particularly:

- Booking approval and rejection.
- Machinery allocation.
- Job verification.
- Invoice creation.
- Payment recording.
- Payroll changes.
- Subsidy approval and receipt.
- Maintenance status changes.

---

## 18. Testing Architecture

Testing must happen throughout development, not only at the end.

### Backend testing

Test:

- Authentication.
- RBAC.
- Resource ownership.
- Request validation.
- Database relationships.
- Business calculations.
- Scheduling conflicts.
- Booking and job status transitions.
- Invoice and payment calculations.
- Payroll calculations.

### Frontend testing

Test:

- Login and logout.
- Protected routes.
- Role-based navigation.
- Forms and validation.
- Loading states.
- Error states.
- Table and filter behavior.
- Responsive layouts.
- API integration.

### Integration testing

Test the complete workflows:

1. Farmer registration.
2. Field registration.
3. Machinery registration.
4. Booking request.
5. Manager approval.
6. Machinery and operator allocation.
7. Job execution.
8. Job verification.
9. Invoice generation.
10. Payment recording.
11. Outstanding balance calculation.

Also test:

- Maintenance preventing machinery allocation.
- Verified job hours contributing to payroll.
- Subsidy claims remaining separate from received income.
- Owner analytics reflecting actual data.

---

## 19. Deployment Architecture

The final application will be deployed using:

```text
             USER BROWSER
                  |
                  v
           REACT FRONTEND
                  |
             HTTPS REQUEST
                  |
                  v
           EXPRESS BACKEND
                  |
                  v
              PRISMA
                  |
                  v
             POSTGRESQL
```

Deployment requirements:

- Frontend and backend must use production environment variables.
- Backend must connect securely to PostgreSQL.
- Database migrations must be applied through a controlled deployment process.
- Secrets must not be committed.
- CORS must allow only approved origins.
- Use HTTPS in production.
- Configure appropriate database backups.
- Verify authentication and authorization in the deployed environment.

Deployment providers may be selected separately based on available infrastructure.

---

## 20. Architecture Decision Summary

| Decision | Selected approach |
|---|---|
| Frontend architecture | React feature-based architecture |
| Frontend tooling | Vite |
| Backend architecture | Express modular monolith |
| Database | PostgreSQL |
| ORM | Prisma |
| API style | REST |
| API versioning | `/api/v1` |
| Authentication | JWT |
| Authorization | RBAC + resource ownership |
| State management | Zustand |
| Styling | Centralized plain CSS |
| Development strategy | Foundation-first, parallel branches |
| Developer allocation | Developer A and Developer B |
| Development workflow | 8 approval-gated phases per developer |
| Git strategy | main + developer-A + developer-B |
| Integration | Pull requests and integration testing |

---

## 21. Instructions for AI Coding Agents

Before implementing any feature:

1. Read this architecture document.
2. Read `01-PROJECT-FOUNDATION.md`.
3. Read the business requirements.
4. Read the role and permission definitions.
5. Read the database and API design.
6. Read the UI/UX design system.
7. Read the relevant developer execution plan.
8. Inspect the actual repository and existing implementation.

### Strict implementation rules

- Do not introduce microservices.
- Do not create a second backend.
- Do not create a second PostgreSQL database for a developer branch.
- Do not duplicate authentication or RBAC.
- Do not duplicate common UI components.
- Do not change shared API contracts without coordination.
- Do not implement features outside the assigned ownership.
- Do not overwrite existing working code without inspection.
- Do not hardcode production business data.
- Do not introduce Tailwind CSS.
- Do not bypass backend validation.
- Do not skip tests.
- Do not start a later phase without explicit approval.

### Final architecture principle

**One application. One backend. One database. One shared foundation. Two independent development branches. Sixteen controlled development phases. One integrated product.**

Every implementation decision must support this principle.