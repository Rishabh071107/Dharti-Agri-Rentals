# 09 – Development and Team Allocation

## Dharti Agri Rentals – Development Workflow, Branch Strategy and Phase Allocation

**Project:** Dharti Agri Rentals  
**Team Number:** 20  
**Team Captain:** Rishabh M  
**Team Members:** Ashwin K, Yalini Sri T  
**Architecture:** Modular Monolith  
**Frontend:** React + Vite  
**Backend:** Node.js + Express  
**ORM:** Prisma  
**Database:** PostgreSQL  
**Version Control:** Git and GitHub

---

# 1. Purpose of This Document

This document defines the complete development strategy for Dharti Agri Rentals.

It establishes:

- Foundation development on the `main` branch.
- Basic authentication and RBAC implementation.
- Developer A and Developer B responsibilities.
- Eight development phases for each developer.
- Git branching and merging strategy.
- Shared database and API coordination.
- Commit requirements.
- Testing and integration procedures.
- Mandatory phase approval rules.

All developers and AI coding agents must follow this workflow.

**The most important rule is that parallel development must not begin until the foundation on `main` is completed, tested and approved.**

---

# 2. Overall Development Strategy

Development will follow three major stages.

## Stage 1 – Foundation Development

<badge color="info">Main branch only</badge>

Build the initial application foundation directly on the `main` branch.

This includes:

- Repository structure.
- Frontend setup.
- Backend setup.
- PostgreSQL connection.
- Prisma configuration.
- Initial database schema.
- Authentication.
- Basic Role-Based Access Control (RBAC).
- Shared UI components.
- Protected routes.
- Common API response handling.

Both Developer A and Developer B must use this foundation.

## Stage 2 – Parallel Development

<badge color="success">Two developer branches</badge>

After foundation completion and approval:

- Create `developer-A`.
- Create `developer-B`.

Both developers work independently on their assigned modules.

Each developer has exactly eight sequential phases.

## Stage 3 – Integration and Final Testing

Merge completed work into `main` through reviewed pull requests.

Perform:

- Backend integration.
- Frontend integration.
- Database migration validation.
- End-to-end workflow testing.
- Role authorization testing.
- UI consistency testing.
- Production build validation.
- Hackathon demonstration preparation.

---

# 3. Repository Structure

The following structure is the target structure.

Existing repository structure must be inspected before creating or moving files. Do not overwrite working code unnecessarily.

```text
dharti-agri-rentals/
│
├── README.md
├── foundations.md
│
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       │   ├── common/
│       │   ├── layout/
│       │   └── ui/
│       ├── features/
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
│       │   └── analytics/
│       ├── hooks/
│       ├── layouts/
│       ├── lib/
│       ├── routes/
│       ├── services/
│       ├── stores/
│       ├── styles/
│       └── main.jsx
│
├── server/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.js
│   │
│   └── src/
│       ├── config/
│       ├── middleware/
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
│       │   └── analytics/
│       ├── routes/
│       ├── services/
│       ├── utils/
│       ├── validators/
│       └── app.js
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
└── .gitignore
```

The structure may be adapted to the existing project, but module ownership and architectural boundaries must remain clear.

---

# 4. Stage 1 – Foundation Development on Main

**Branch:** `main`

**Owner:** Shared foundation responsibility

**Document:** `foundations.md`

No developer-specific module development should begin before this stage is complete.

## 4.1 Foundation Phase F1 – Repository and Project Setup

Tasks:

- Initialize Git repository.
- Configure React with Vite.
- Configure Node.js and Express.
- Create client and server directory structures.
- Configure environment variables.
- Create `.gitignore`.
- Install required dependencies.
- Add development scripts.
- Verify frontend and backend startup.

Expected result:

- React application runs.
- Express server runs.
- Client can communicate with the backend.

## 4.2 Foundation Phase F2 – Database and Prisma Setup

Tasks:

- Configure PostgreSQL.
- Configure Prisma.
- Create initial Prisma schema.
- Define User model.
- Define UserRole enum.
- Define account status.
- Create initial migration.
- Configure database seed script.
- Verify database connectivity.

Expected result:

- PostgreSQL connection works.
- Prisma migrations work.
- Initial user records can be seeded.

## 4.3 Foundation Phase F3 – Authentication

Tasks:

- Implement user login.
- Implement password hashing using bcrypt.
- Implement JWT generation.
- Implement JWT verification.
- Implement logout/session handling according to the chosen token strategy.
- Add authentication middleware.
- Validate credentials.
- Handle disabled accounts.

Expected result:

- Users can authenticate securely.
- Protected APIs reject unauthenticated requests.

## 4.4 Foundation Phase F4 – Basic RBAC

Implement the five application roles:

- OWNER
- MANAGER
- OPERATOR
- FARMER
- MECHANIC

Tasks:

- Create centralized role definitions.
- Implement role authorization middleware.
- Define permission rules.
- Protect backend routes.
- Implement frontend protected routes.
- Add role-based dashboard redirection.
- Prevent unauthorized role changes.
- Add authorization tests.

Expected result:

- Each user can access only authorized features.
- Backend authorization is enforced independently of frontend visibility.

## 4.5 Foundation Phase F5 – Shared Frontend Foundation

Tasks:

- Create the global application layout.
- Create shared sidebar.
- Create top navigation bar.
- Create reusable buttons.
- Create reusable input components.
- Create tables and status badges.
- Create loading indicators.
- Create empty states.
- Create error states.
- Configure centralized CSS variables.
- Implement role-based navigation.

Design requirements:

- Follow `06-UI-UX-DESIGN-SYSTEM.md`.
- Use centralized plain CSS.
- Do not use Tailwind.
- Use consistent typography, spacing and colors.

## 4.6 Foundation Phase F6 – Shared Backend Infrastructure

Tasks:

- Configure Express application.
- Configure API routing.
- Add centralized error handling.
- Add request validation.
- Add authentication middleware.
- Add authorization middleware.
- Add common response utilities.
- Add logging.
- Add health-check endpoint.
- Add consistent pagination conventions.

Expected result:

- Every developer can build modules using the same backend conventions.

## 4.7 Foundation Phase F7 – Integration and Foundation Verification

Tasks:

- Test login for all roles.
- Test invalid credentials.
- Test protected endpoints.
- Test role restrictions.
- Test frontend route protection.
- Test PostgreSQL connectivity.
- Test Prisma migrations.
- Verify shared components.
- Verify frontend and backend build.

Expected result:

- Foundation is stable.
- No known critical authentication or authorization defects remain.

## 4.8 Foundation Phase F8 – Foundation Freeze and Branch Creation

Tasks:

- Review foundation code.
- Finalize shared schema.
- Finalize common API contracts.
- Finalize shared frontend components.
- Update documentation.
- Commit all completed foundation changes.
- Push `main`.
- Obtain explicit approval from the user.
- Create developer branches from the approved `main` commit.

Commands:

```bash
git checkout main
git pull origin main

git checkout -b developer-A
git push -u origin developer-A

git checkout main
git checkout -b developer-B
git push -u origin developer-B
```

**Important:** Execute branch creation only after F1–F7 are complete, F8 review is complete and the user approves the foundation.

Both developer branches must start from the same approved foundation commit.

---

# 5. Stage 2 – Parallel Development

After foundation approval, both developers can work in parallel.

## Branch ownership

| Branch | Owner | Responsibility |
|---|---|---|
| `main` | Shared integration | Stable, tested application |
| `developer-A` | Developer A | Operations and service delivery |
| `developer-B` | Developer B | Finance and business management |

Each developer must work only on their assigned branch.

Do not directly push incomplete feature work to `main`.

---

# 6. Developer A – Operations and Service Delivery

**Branch:** `developer-A`

**Total phases:** 8

**Primary responsibility:** Farmer management, field management, machinery, booking, scheduling and job execution.

## Phase A1 – Farmer Management

### Scope

- Farmer CRUD.
- Farmer profile.
- Search and filtering.
- Farmer account association.
- Farmer status.
- Farmer booking history view.

### Backend

- Farmer Prisma integration.
- Farmer routes.
- Controllers and services.
- Request validation.
- RBAC.
- Search and pagination.

### Frontend

- Farmer listing page.
- Add farmer form.
- Edit farmer form.
- Farmer detail page.
- Farmer search and filters.

### Acceptance Criteria

- Manager can create and update farmers.
- Farmer records persist correctly.
- Search works.
- Authorization works.
- Farmer data is not exposed across unauthorized accounts.

### Expected commit examples

```text
feat(farmers): add farmer profile model
feat(farmers): implement farmer CRUD APIs
feat(farmers): build farmer management UI
test(farmers): add farmer validation tests
```

Stop after A1 and request approval.

---

## Phase A2 – Field Management

### Scope

- Field registration.
- Field editing.
- Farmer-field relationship.
- Area and unit management.
- Field listing.
- Field history.

### Backend

- Field model integration.
- Field CRUD APIs.
- Area validation.
- Farmer ownership validation.

### Frontend

- Field list.
- Add field form.
- Edit field form.
- Farmer field details.
- Area unit selection.

### Acceptance Criteria

- A farmer can have multiple fields.
- Field records belong to the correct farmer.
- Area and unit are stored correctly.
- Registered area is never overwritten by job completion data.

### Expected commit examples

```text
feat(fields): add field data model
feat(fields): implement field APIs
feat(fields): add area unit validation
feat(fields): build field management screens
```

Stop after A2 and request approval.

---

## Phase A3 – Machinery Management

### Scope

- Machinery categories.
- Machinery inventory.
- Machinery registration.
- Machinery editing.
- Machinery availability.
- Machinery search and filters.

### Backend

- Machinery and category APIs.
- Status management.
- Validation.
- Availability queries.

### Frontend

- Machinery inventory page.
- Machinery creation form.
- Machinery details page.
- Category management.
- Availability status indicators.

### Acceptance Criteria

- Managers can register machinery.
- Categories can be managed.
- Machine status is accurate.
- Machines under maintenance cannot be allocated.
- Historical records remain accessible.

### Expected commit examples

```text
feat(machinery): implement category management
feat(machinery): add machinery CRUD APIs
feat(machinery): add availability management
feat(machinery): build inventory UI
```

Stop after A3 and request approval.

---

## Phase A4 – Booking Management

### Scope

- Farmer booking requests.
- Booking approval.
- Booking rejection.
- Booking cancellation.
- Booking status management.
- Booking history.

### Backend

- Booking APIs.
- Farmer and field validation.
- Booking status transitions.
- Authorization.
- Duplicate and invalid request handling.

### Frontend

- Booking list.
- Create booking form.
- Booking details.
- Booking approval interface.
- Booking status filters.

### Acceptance Criteria

- Farmers can submit requests.
- Managers can approve or reject.
- Invalid field and farmer combinations are blocked.
- Booking remains separate from Job.
- Booking status is consistent.

### Expected commit examples

```text
feat(bookings): implement booking model integration
feat(bookings): add booking creation API
feat(bookings): implement approval workflow
feat(bookings): build booking management UI
```

Stop after A4 and request approval.

---

## Phase A5 – Scheduling and Allocation

### Scope

- Machine availability checking.
- Operator availability checking.
- Scheduling conflict detection.
- Time slot suggestions.
- Travel and buffer time consideration.
- Manager-approved allocation.

### Backend

- Scheduling service.
- Machine conflict detection.
- Operator conflict detection.
- Maintenance availability checks.
- Allocation API.
- Transaction-safe allocation confirmation.

### Frontend

- Scheduling calendar.
- Available machine list.
- Available operator list.
- Suggested time slots.
- Allocation confirmation interface.

### Acceptance Criteria

- Overlapping machine reservations are blocked.
- Overlapping operator assignments are blocked.
- Maintenance periods are respected.
- Manager confirms final allocation.
- Availability is rechecked when allocation is confirmed.

### Expected commit examples

```text
feat(scheduling): implement machine conflict detection
feat(scheduling): implement operator availability
feat(scheduling): add allocation service
feat(scheduling): build scheduling interface
```

Stop after A5 and request approval.

---

## Phase A6 – Job Creation and Assignment

### Scope

- Create jobs from approved bookings.
- Assign machinery.
- Assign operators.
- Maintain job status.
- Display assigned jobs.

### Backend

- Job creation service.
- Booking-to-job conversion.
- Assignment validation.
- Job status management.
- Duplicate job prevention.

### Frontend

- Job list.
- Create job workflow.
- Assign operator.
- Job details page.
- Manager job dashboard.

### Acceptance Criteria

- Only eligible approved bookings can become jobs.
- Job references the correct booking.
- Machine and operator assignments are valid.
- Duplicate job creation is prevented.
- Operator can see assigned jobs only.

### Expected commit examples

```text
feat(jobs): implement job creation service
feat(jobs): add operator assignment
feat(jobs): implement job status workflow
feat(jobs): build job management interface
```

Stop after A6 and request approval.

---

## Phase A7 – Job Execution and Verification

### Scope

- Operator job execution.
- Start and end readings.
- Actual completed acreage.
- Job evidence.
- Farmer confirmation.
- Dispute handling.

### Backend

- Job start API.
- Job completion API.
- Meter reading validation.
- Actual area validation.
- Evidence handling.
- Verification and dispute APIs.

### Frontend

- Operator dashboard.
- Assigned job details.
- Start job action.
- Complete job form.
- Evidence upload.
- Farmer verification page.
- Dispute interface.

### Acceptance Criteria

- Operator can start and complete assigned jobs.
- Actual readings are saved.
- Actual completed area is stored separately from registered area.
- Evidence is linked to the correct job.
- Farmer or authorized manager can verify work.
- Disputed jobs are not treated as verified.

### Expected commit examples

```text
feat(jobs): implement job start and completion
feat(jobs): add meter reading validation
feat(jobs): implement evidence upload
feat(jobs): add farmer verification workflow
test(jobs): add execution and verification tests
```

Stop after A7 and request approval.

---

## Phase A8 – Operations Integration and Testing

### Scope

Integrate all Developer A modules.

### Tasks

- Test farmer-to-field workflow.
- Test machinery registration.
- Test booking approval.
- Test scheduling.
- Test operator allocation.
- Test job creation.
- Test job execution.
- Test verification.
- Fix integration issues.
- Validate authorization.
- Verify UI consistency.
- Update documentation.

### Acceptance Criteria

A complete operational workflow must work:

Farmer → Field → Booking → Approval → Scheduling → Allocation → Job → Execution → Verification

### Expected commit examples

```text
test(operations): add end-to-end workflow tests
fix(operations): resolve booking and job integration
fix(operations): resolve scheduling edge cases
docs(operations): document module integration
```

Stop after A8 and request final integration approval.

---

# 7. Developer B – Finance and Business Management

**Branch:** `developer-B`

**Total phases:** 8

**Primary responsibility:** Invoices, payments, maintenance, fuel, payroll, subsidies and analytics.

Developer B must use the agreed foundation and shared schema/API contracts.

Developer B must not independently redefine shared User, Machinery, OperatorProfile or Job models.

## Phase B1 – Invoice Management

### Scope

- Generate invoices from verified jobs.
- Calculate rental charges.
- Preserve historical rates.
- Support invoice details.
- Invoice status management.
- Printable invoice view.

### Backend

- Invoice APIs.
- Invoice calculation service.
- Verified job validation.
- Duplicate invoice prevention.
- Transaction-safe invoice creation.

### Frontend

- Invoice list.
- Invoice details.
- Generate invoice interface.
- Invoice status indicators.
- Print-friendly invoice view.

### Acceptance Criteria

- Only verified jobs can generate final invoices.
- Actual completed acreage is used.
- Historical rate snapshot is preserved.
- Duplicate invoice generation is prevented.
- Invoice calculations are performed on the backend.

### Expected commit examples

```text
feat(invoices): implement invoice data integration
feat(invoices): add invoice generation service
feat(invoices): implement rate snapshot calculation
feat(invoices): build invoice interface
```

Stop after B1 and request approval.

---

## Phase B2 – Payment Management

### Scope

- Full payment recording.
- Partial payment recording.
- Multiple payments per invoice.
- Payment method.
- Payment receipts.
- Outstanding balance.
- Payment history.

### Backend

- Payment APIs.
- Payment validation.
- Outstanding balance calculation.
- Invoice status update.
- Payment correction and audit handling.

### Frontend

- Record payment form.
- Payment history.
- Invoice payment summary.
- Outstanding balance display.
- Receipt view.

### Acceptance Criteria

- Partial payments work correctly.
- Outstanding balances are accurate.
- Multiple payments are supported.
- Payment records are auditable.
- Invoice status reflects successful payments.

### Expected commit examples

```text
feat(payments): implement payment recording
feat(payments): support partial payments
feat(payments): calculate outstanding balance
feat(payments): build payment history UI
```

Stop after B2 and request approval.

---

## Phase B3 – Maintenance Management

### Scope

- Maintenance records.
- Service scheduling.
- Repair tracking.
- Maintenance costs.
- Machine availability restrictions.

### Backend

- Maintenance APIs.
- Maintenance status management.
- Machinery availability integration.
- Maintenance history queries.

### Frontend

- Maintenance dashboard.
- Create maintenance record.
- Update maintenance status.
- Maintenance history.
- Upcoming maintenance list.

### Acceptance Criteria

- Managers can create maintenance records.
- Machines under blocking maintenance cannot be allocated.
- Maintenance completion updates availability.
- Maintenance history is preserved.

### Expected commit examples

```text
feat(maintenance): add maintenance APIs
feat(maintenance): implement maintenance status workflow
feat(maintenance): integrate machinery availability
feat(maintenance): build maintenance dashboard
```

Stop after B3 and request approval.

---

## Phase B4 – Fuel Management

### Scope

- Fuel records.
- Fuel quantity.
- Fuel purchase price.
- Fuel expenditure.
- Machinery association.
- Optional job association.

### Backend

- Fuel APIs.
- Fuel calculation service.
- Machinery relationship validation.
- Fuel history and reporting.

### Frontend

- Fuel entry form.
- Fuel history.
- Machinery fuel records.
- Fuel expenditure summary.

### Acceptance Criteria

- Fuel records are stored correctly.
- Fuel expenditure is calculated accurately.
- Records are associated with valid machinery.
- Fuel expenditure is not counted as revenue.

### Expected commit examples

```text
feat(fuel): implement fuel record APIs
feat(fuel): calculate fuel expenditure
feat(fuel): add machinery fuel history
feat(fuel): build fuel management UI
```

Stop after B4 and request approval.

---

## Phase B5 – Operator Payroll

### Scope

- Operator wage configuration.
- Verified working hours.
- Payroll calculation.
- Payroll records.
- Payroll payment status.

### Backend

- Payroll APIs.
- Verified job hours retrieval.
- Wage calculation service.
- Payroll period validation.
- Duplicate payroll prevention.
- Payroll audit handling.

### Frontend

- Operator wage configuration.
- Payroll dashboard.
- Generate payroll.
- Payroll details.
- Mark payroll paid.

### Acceptance Criteria

- Only verified job hours are used.
- Wage calculation is accurate.
- Wage snapshots are preserved.
- Duplicate payroll is prevented.
- Paid records are not silently modified.

### Expected commit examples

```text
feat(payroll): implement operator wage configuration
feat(payroll): calculate verified working hours
feat(payroll): implement payroll generation
feat(payroll): build payroll dashboard
```

Stop after B5 and request approval.

---

## Phase B6 – Subsidy Management

### Scope

- Subsidy application creation.
- Scheme information.
- Machinery association.
- Document references.
- Application status.
- Approved and received amounts.

### Backend

- Subsidy APIs.
- Application status workflow.
- Amount validation.
- Document metadata.
- Subsidy history.

### Frontend

- Subsidy application form.
- Application list.
- Application details.
- Status tracking.
- Received amount summary.

### Acceptance Criteria

- Managers can create applications.
- Application statuses can be updated.
- Approved and received amounts remain separate.
- Pending subsidy is excluded from received revenue.

### Expected commit examples

```text
feat(subsidy): implement application APIs
feat(subsidy): add status tracking
feat(subsidy): implement amount validation
feat(subsidy): build subsidy management UI
```

Stop after B6 and request approval.

---

## Phase B7 – Analytics Dashboard

### Scope

- Operational metrics.
- Financial metrics.
- Revenue trends.
- Booking trends.
- Machinery utilization.
- Outstanding balances.
- Maintenance alerts.

### Backend

- Analytics services.
- Aggregation queries.
- Date filtering.
- Machinery utilization calculations.
- Financial metric calculations.
- Role-based analytics access.

### Frontend

- Owner dashboard.
- Metric cards.
- Revenue charts.
- Booking charts.
- Machinery utilization charts.
- Recent activity.
- Date filters.

### Acceptance Criteria

- Dashboard uses actual database data.
- Financial calculations are accurate.
- Invoiced and collected revenue remain separate.
- Pending subsidies are excluded from received income.
- Date filters work correctly.
- Owner-only metrics are protected.

### Expected commit examples

```text
feat(analytics): implement operational aggregations
feat(analytics): implement financial metrics
feat(analytics): add dashboard chart APIs
feat(analytics): build owner dashboard
test(analytics): add calculation tests
```

Stop after B7 and request approval.

---

## Phase B8 – Finance Integration and Testing

### Scope

Integrate all Developer B modules.

### Tasks

- Test invoice generation.
- Test partial payments.
- Test outstanding balances.
- Test maintenance availability integration.
- Test fuel calculations.
- Test payroll calculations.
- Test subsidy status and received amounts.
- Test analytics calculations.
- Verify authorization.
- Fix integration issues.
- Update documentation.

### Acceptance Criteria

A complete financial workflow must work:

Verified Job → Invoice → Payment → Outstanding Balance → Financial Analytics

Maintenance, fuel, payroll and subsidy data must also be reflected correctly in relevant reports.

### Expected commit examples

```text
test(finance): add invoice and payment workflow tests
test(finance): validate payroll and expense calculations
fix(finance): resolve financial integration issues
docs(finance): document module integration
```

Stop after B8 and request final integration approval.

---

# 8. Shared Development Rules

Both developers must follow these rules.

## 8.1 Database Ownership

Developer A primarily owns:

- FarmerProfile.
- FarmerField.
- MachineryCategory.
- Machinery.
- Booking.
- Job.
- JobEvidence.

Developer B primarily owns:

- Invoice.
- InvoiceItem.
- Payment.
- MaintenanceRecord.
- FuelRecord.
- PayrollRecord.
- PayrollItem.
- SubsidyApplication.

Shared models:

- User.
- OperatorProfile.
- Machinery.
- Job.
- AuditLog.

Shared model changes must be discussed and agreed before implementation.

The final ownership boundary must follow the approved Prisma schema and API contracts.

## 8.2 API Contract Rules

- Follow the base API path defined in `04-SYSTEM-ARCHITECTURE.md`.
- Follow endpoint contracts in `05-DATABASE-AND-API-DESIGN.md`.
- Use consistent request and response structures.
- Validate every incoming request.
- Enforce RBAC on every protected endpoint.
- Document changes to shared endpoints.
- Do not create duplicate endpoints for the same business operation.

## 8.3 Frontend Rules

- Use shared UI components.
- Use the same design system.
- Use centralized CSS.
- Do not introduce Tailwind.
- Use consistent form validation.
- Implement loading, empty and error states.
- Use shared API utilities.
- Do not duplicate layouts unnecessarily.

## 8.4 Integration Rules

- Do not overwrite another developer's code.
- Do not merge unfinished work without review.
- Communicate shared model changes.
- Resolve merge conflicts carefully.
- Run tests after integration.
- Keep `main` stable.

---

# 9. Git Branching Strategy

## 9.1 Branch Structure

```text
main
 │
 ├── developer-A
 │     ├── A1 Farmer
 │     ├── A2 Fields
 │     ├── A3 Machinery
 │     ├── A4 Booking
 │     ├── A5 Scheduling
 │     ├── A6 Job Creation
 │     ├── A7 Job Execution
 │     └── A8 Integration
 │
 └── developer-B
       ├── B1 Invoice
       ├── B2 Payment
       ├── B3 Maintenance
       ├── B4 Fuel
       ├── B5 Payroll
       ├── B6 Subsidy
       ├── B7 Analytics
       └── B8 Integration
```

This diagram represents ownership and phase order. Each developer must make commits on their own branch.

## 9.2 Starting Work

Developer A:

```bash
git checkout developer-A
git pull origin developer-A
```

Developer B:

```bash
git checkout developer-B
git pull origin developer-B
```

## 9.3 Committing Changes

Before committing:

```bash
git status
git diff
```

After testing:

```bash
git add .
git commit -m "feat(module): describe completed functionality"
git push origin developer-A
```

For Developer B:

```bash
git push origin developer-B
```

## 9.4 Integration

When a phase is complete:

1. Review changed files.
2. Run relevant tests.
3. Verify the build.
4. Push the feature branch.
5. Create a pull request.
6. Review the changes.
7. Resolve conflicts.
8. Merge only after approval.

Do not merge untested work directly into `main`.

---

# 10. Git Commit Target – Minimum 40 Meaningful Commits

<badge color="warning">Mandatory project target</badge>

The project must aim for at least **40 meaningful Git commits** across foundation development, Developer A and Developer B.

The purpose is to maintain a clear development history and demonstrate incremental implementation.

The commit target must never be achieved through empty commits, duplicate commits or artificial splitting of trivial changes.

## 10.1 Suggested Commit Distribution

| Workstream | Target Commits |
|---|---:|
| Foundation on main | 8 |
| Developer A – 8 phases | 16 |
| Developer B – 8 phases | 16 |
| Integration and final fixes | 4 |
| **Total target** | **44** |

These are planning targets, not a reason to create unnecessary changes. If a phase requires more legitimate commits, create them. If a change is too small to justify a separate commit, group it with related work.

## 10.2 Commit Message Convention

Use:

```text
type(scope): description
```

Examples:

```text
feat(auth): implement JWT login
feat(farmers): add farmer registration API
feat(fields): add field area validation
feat(bookings): implement approval workflow
feat(scheduling): prevent machine overlap
feat(jobs): implement operator job completion
feat(invoices): generate invoice from verified job
feat(payments): support partial payments
feat(analytics): add monthly revenue aggregation
fix(auth): reject disabled user accounts
fix(scheduling): prevent concurrent allocation conflicts
test(payments): add outstanding balance tests
docs(api): update booking endpoint documentation
refactor(ui): extract reusable status badge
```

## 10.3 Allowed Commit Types

| Type | Usage |
|---|---|
| feat | New functionality |
| fix | Bug fixes |
| test | Tests |
| docs | Documentation |
| refactor | Code improvement without changing intended behavior |
| style | Formatting or styling changes |
| chore | Configuration and maintenance |

## 10.4 Commit Quality Rules

- Every commit must represent a real change.
- Commit messages must describe the change.
- Avoid committing broken code.
- Do not commit secrets or `.env` files.
- Do not create empty commits to increase the count.
- Do not repeatedly commit the same unchanged implementation.
- Prefer small, logically grouped commits.
- Commit after completing meaningful units of work.
- Ensure each phase has a traceable commit history.

---

# 11. Mandatory Phase Approval Protocol

<badge color="danger">Strict execution rule</badge>

This is the most important workflow restriction for AI coding agents.

**An AI coding agent must never automatically move from one phase to another.**

Every phase requires explicit user approval.

## 11.1 Required Process

After completing any foundation or developer phase, the AI agent must:

1. Stop coding.
2. Summarize what was implemented.
3. List all created files.
4. List all modified files.
5. Explain the database changes.
6. List API endpoints implemented.
7. Explain frontend functionality completed.
8. List tests executed.
9. Report test results.
10. Report build status.
11. Report Git commit hashes and messages.
12. List incomplete items and known issues.
13. Ask for permission to proceed.

## 11.2 Required Completion Report Format

```text
PHASE COMPLETION REPORT

Project: Dharti Agri Rentals
Branch: developer-A
Completed Phase: A1 – Farmer Management

1. Features Implemented
- Farmer registration
- Farmer listing
- Farmer editing
- Search and filtering

2. Files Created
- List of files

3. Files Modified
- List of files

4. Database Changes
- Prisma model changes
- Migration details

5. API Changes
- Endpoint list

6. Frontend Changes
- Pages and components

7. Tests
- Tests executed
- Passed
- Failed

8. Build Status
- Frontend build
- Backend checks

9. Git Commits
- Commit hashes
- Commit messages

10. Known Issues
- Remaining issues

PHASE STATUS: COMPLETED

NEXT PHASE: A2 – Field Management

May I proceed with Phase A2?
```

For Developer B, use the corresponding B phase.

## 11.3 Approval Rules

- Do not assume approval from silence.
- Do not assume approval because tests passed.
- Do not begin the next phase in the same execution.
- Do not start another developer's phase.
- Continue only after the user explicitly approves the next phase.
- If the user requests changes, address those changes before asking for approval again.

---

# 12. Dependency Management Between Developers

Developer A and Developer B have independent module responsibilities, but some modules depend on shared data.

## 12.1 Dependency Matrix

| Developer B Module | Dependency |
|---|---|
| Invoice | Verified Job |
| Payment | Invoice |
| Maintenance | Machinery |
| Fuel | Machinery and optional Job |
| Payroll | OperatorProfile and verified Job |
| Subsidy | Machinery and subsidy application data |
| Analytics | Data from both developers |

## 12.2 Independence Strategy

Developer B should not wait for all of Developer A's modules to be finished.

Use:

- Agreed Prisma schema.
- Agreed API contracts.
- Seeded test data.
- Stable fixture IDs.
- Mock service boundaries for isolated tests.

Example:

Developer B can test invoice generation using a seeded verified job.

Once Developer A's actual job module is integrated, run the same tests against the real implementation.

Mock data is acceptable for isolated development tests, but completed product features must use real application data.

## 12.3 Shared Model Change Protocol

If a developer needs to change a shared model:

1. Explain the required change.
2. Identify affected modules.
3. Discuss the change with the other developer.
4. Agree on the final schema.
5. Update documentation.
6. Coordinate migrations.
7. Implement and test the change.
8. Inform the other developer before integration.

Never independently change shared model fields and assume the other branch will automatically remain compatible.

---

# 13. Integration Strategy

Integration should happen incrementally rather than waiting until the end.

## 13.1 Integration Checkpoints

Recommended checkpoints:

- Foundation completion.
- Developer A Phase A2 and Developer B Phase B2.
- Developer A Phase A4 and Developer B Phase B4.
- Developer A Phase A6 and Developer B Phase B6.
- Developer A Phase A7 and Developer B Phase B7.
- Final integration after A8 and B8.

These checkpoints are integration opportunities, not permission to skip phase approvals.

## 13.2 Integration Checklist

Before merging:

- [ ] Correct source branch.
- [ ] No unrelated changes.
- [ ] Prisma schema reviewed.
- [ ] Migrations validated.
- [ ] API contracts checked.
- [ ] RBAC verified.
- [ ] Tests executed.
- [ ] Frontend build succeeds.
- [ ] Backend starts correctly.
- [ ] No secrets committed.
- [ ] Pull request reviewed.

## 13.3 Main Branch Protection

The `main` branch must contain only stable, integrated code.

Rules:

- No unfinished feature commits.
- No direct unreviewed integration.
- No broken database migrations.
- No unresolved critical defects.
- No untested changes to authentication or RBAC.

---

# 14. Testing Responsibilities

## Developer A

Responsible for tests covering:

- Farmer CRUD.
- Field registration.
- Area validation.
- Machinery availability.
- Booking creation and approval.
- Scheduling conflicts.
- Operator assignment.
- Job execution.
- Job verification.
- Evidence association.

## Developer B

Responsible for tests covering:

- Invoice generation.
- Rate snapshot integrity.
- Partial payments.
- Outstanding balances.
- Maintenance restrictions.
- Fuel calculations.
- Payroll calculations.
- Subsidy status tracking.
- Analytics calculations.

## Shared Foundation

Responsible for tests covering:

- Authentication.
- JWT verification.
- Role authorization.
- Protected routes.
- Database connectivity.
- Error handling.
- Shared frontend components.

## Integration Testing

The final integrated application must verify the complete workflow:

Farmer → Field → Booking → Scheduling → Job → Verification → Invoice → Payment → Analytics

---

# 15. Definition of Phase Completion

A phase is complete only when:

- Required features are implemented.
- Backend functionality works.
- Frontend functionality works.
- Database integration works.
- Validation is implemented.
- RBAC is enforced.
- Relevant tests pass.
- Existing functionality remains stable.
- Build succeeds.
- Changes are committed.
- Completion report is provided.
- User approval is requested.

A page that only looks complete is not a completed phase.

---

# 16. Final Project Completion Criteria

The project is ready for final demonstration when:

1. Foundation is stable on `main`.
2. Both developer branches are integrated.
3. All 16 developer phases are completed.
4. All core modules work together.
5. Authentication and RBAC are verified.
6. Database migrations work from a clean setup.
7. Farmer-to-payment workflow is functional.
8. Owner analytics use actual data.
9. Responsive UI works across relevant screen sizes.
10. Critical integration and validation tests pass.
11. At least 40 meaningful commits are present in the project history.
12. README and technical documentation are updated.
13. Demo data and demo sequence are prepared.
14. No known critical defects remain.

---

# 17. Final Instructions to AI Coding Agents

Before beginning any task:

1. Read `README.md`.
2. Read `foundations.md`.
3. Read the relevant documents in `docs/`.
4. Inspect the existing repository.
5. Verify the current Git branch.
6. Understand module ownership.
7. Identify dependencies.
8. Implement only the currently approved phase.

Never:

- Start parallel development before foundation approval.
- Create developer branches before the foundation is complete.
- Skip a phase.
- Automatically proceed to the next phase.
- Modify another developer's modules without coordination.
- Redefine shared database models independently.
- Bypass RBAC.
- Introduce Tailwind.
- Commit secrets.
- Create meaningless commits to inflate the commit count.
- Claim a test passed without executing it.
- Merge unreviewed or broken code into `main`.

After every phase, stop and request explicit approval.

**The development process is sequential within each developer branch, parallel between Developer A and Developer B, and controlled by explicit user approval at every phase boundary.**

---

# 18. Final Development Principle

Dharti Agri Rentals must be developed with a stable foundation, clearly separated module ownership, controlled parallel development and disciplined Git practices.

The objective is not simply to finish features quickly.

The objective is to produce a reliable, integrated, demonstrable agricultural machinery rental platform with:

- Clean architecture.
- Secure role-based access.
- Consistent database design.
- Reliable business workflows.
- Meaningful Git history.
- Tested integrations.
- Clear development accountability.

**Build the foundation once. Develop modules independently. Integrate carefully. Verify every phase. Never proceed without approval.**