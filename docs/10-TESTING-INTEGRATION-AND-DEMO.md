# 10 – Testing, Integration and Demo Strategy

## Dharti Agri Rentals

**Team Number:** 20  
**Team Captain:** Rishabh M.  
**Team Members:** Ashwin K, Yalini Sri T.  
**Technology Stack:** React + Vite, Node.js + Express, Prisma ORM, PostgreSQL  
**Architecture:** Modular Monolith

---

# 1. Purpose of This Document

This document defines how Dharti Agri Rentals must be tested, integrated, verified, and demonstrated.

The goal is to ensure that:

- Every module works independently.
- Developer A and Developer B can integrate their work without breaking existing functionality.
- Frontend, backend, and database operations remain consistent.
- Business rules are correctly enforced.
- Role-based access control works securely.
- The complete rental workflow works from farmer registration to payment.
- The application is stable enough for the Odoo Hackathon demonstration.

This document is mandatory for both developers and the AI coding agent.

---

# 2. Testing Principles

The project must follow these principles:

1. Test every feature before marking its phase complete.
2. Never consider a feature complete merely because its UI is implemented.
3. Verify frontend, backend, database, and API integration.
4. Validate all important business rules on the backend.
5. Test both successful and unsuccessful scenarios.
6. Verify authorization for every protected endpoint.
7. Never use hardcoded values to make dashboards or reports appear functional.
8. Use realistic test data that represents agricultural rental operations.
9. Do not remove existing functionality to fix integration issues without approval.
10. Do not claim a test passed unless it was actually executed.

## Testing levels

| Testing Level | Purpose |
|---|---|
| Unit Testing | Test individual functions and components |
| API Testing | Verify backend endpoints and responses |
| Database Testing | Verify Prisma queries, relationships and constraints |
| Integration Testing | Verify communication between modules |
| Authorization Testing | Verify role-based access |
| End-to-End Testing | Verify complete business workflows |
| UI Testing | Verify usability, responsiveness and interactions |
| Regression Testing | Ensure new changes do not break existing features |

---

# 3. Testing Technology

Use the following tools where appropriate.

| Area | Recommended Tool |
|---|---|
| Frontend | Vitest |
| React Components | React Testing Library |
| Backend | Node.js test runner or Jest |
| API Testing | Supertest |
| Database | PostgreSQL test database |
| ORM | Prisma |
| Manual API Testing | Postman |
| Browser Testing | Playwright |
| Code Quality | ESLint |
| Version Control | Git |

The AI coding agent must first inspect the existing project configuration before installing or replacing testing dependencies.

Do not introduce duplicate testing frameworks without a clear reason.

---

# 4. Test Environment and Configuration

Maintain separate configurations for development and testing.

## 4.1 Environment Variables

The backend must use environment variables for sensitive and environment-specific values.

Example:

```env
NODE_ENV=development
PORT=5000

DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/dharti_agri"

JWT_SECRET="replace-with-a-secure-secret"

CLIENT_URL="http://localhost:5173"
```

The frontend must use the appropriate Vite environment variables.

Example:

```env
VITE_API_BASE_URL="http://localhost:5000/api"
```

Rules:

- Never commit `.env` files containing secrets.
- Provide `.env.example` with placeholder values.
- Never use production credentials in automated tests.
- Never expose database credentials or JWT secrets to the frontend.
- Use a separate test database or isolated test schema.
- Ensure test data can be reset safely.

## 4.2 Database Preparation

Before running tests:

1. Confirm PostgreSQL is available.
2. Confirm the database connection.
3. Apply Prisma migrations.
4. Generate the Prisma Client.
5. Prepare test fixtures.
6. Verify that the test environment does not point to production.

Example commands, subject to the project's package manager and scripts:

```bash
npx prisma generate
npx prisma migrate deploy
npx prisma validate
```

Use the correct migration command for the environment. Do not run destructive database resets against a shared or production database.

---

# 5. Foundation Testing

Before Developer A and Developer B begin parallel development, the foundation must be tested.

## 5.1 Repository and Application Setup

Verify:

- Frontend starts successfully.
- Backend starts successfully.
- PostgreSQL connection works.
- Prisma Client generates successfully.
- Environment variables load correctly.
- Frontend communicates with backend.
- Backend health-check endpoint responds.
- No critical console errors occur.

## 5.2 Authentication Testing

Test the following:

| Test Case | Expected Result |
|---|---|
| Register with valid details | User registered |
| Register with existing email | Duplicate registration rejected |
| Login with correct credentials | Authentication successful |
| Login with incorrect password | Authentication rejected |
| Access protected endpoint without token | 401 Unauthorized |
| Access protected endpoint with valid token | Request accepted |
| Access endpoint with invalid token | Request rejected |
| Logout | Session/token invalidation follows the implemented authentication strategy |

## 5.3 Role-Based Access Testing

Test all defined roles:

- OWNER
- MANAGER
- OPERATOR
- FARMER
- MECHANIC

Verify:

- Each role accesses only permitted functionality.
- Unauthorized API requests are rejected.
- Frontend protected routes work.
- Hiding a button does not replace backend authorization.
- Users cannot access another user's restricted records by changing an ID in the request.

**Foundation approval gate:** Both developers must use the same approved authentication, authorization, API response, database, and frontend layout conventions.

---

# 6. Developer A Testing – Operations Modules

Developer A owns the primary agricultural rental workflow.

The following modules must be tested independently before integration.

## A1 – Farmer Management

Test cases:

- Create farmer.
- Update farmer details.
- View farmer profile.
- Search farmers.
- Filter farmers.
- Prevent duplicate or invalid records according to business rules.
- Verify farmer access restrictions.
- Verify that historical bookings remain linked to the correct farmer.

## A2 – Field Management

Test cases:

- Register a field.
- Update field details.
- View field information.
- Associate a field with the correct farmer.
- Validate field area and measurement units.
- Reject invalid acreage.
- Ensure registered field area is not overwritten by booking or job completion data.

Important:

Maintain separate values for:

- Registered field area.
- Requested booking acreage.
- Actual completed acreage.

These values must never be treated as interchangeable.

## A3 – Machinery Management

Test cases:

- Register machinery.
- Edit machinery details.
- Change machinery availability status.
- View machinery details.
- Filter machinery by category.
- Verify rental rates.
- Verify that unavailable or under-maintenance machinery cannot be allocated.

## A4 – Booking Management

Test cases:

- Create a booking.
- Select farmer and field.
- Select machinery category.
- Enter requested acreage.
- Select preferred date and time.
- View booking details.
- Update booking status.
- Reject invalid booking requests.
- Verify that bookings remain distinct from jobs.

## A5 – Scheduling and Allocation

Test cases:

- Recommend suitable machinery.
- Check machine availability.
- Check operator availability.
- Check maintenance restrictions.
- Check operator working shifts.
- Check travel time and scheduling buffers.
- Detect overlapping bookings.
- Prevent conflicting allocations.
- Verify manager approval before final allocation.

Critical overlap condition:

```javascript
existingStart < newEnd &&
existingEnd > newStart
```

The system must check both machinery and operator conflicts.

Scheduling recommendations must not automatically become confirmed allocations without the required manager approval.

## A6 – Job Creation and Assignment

Test cases:

- Convert an approved booking into a job.
- Assign machinery.
- Assign operator.
- Set scheduled date and time.
- View job details.
- Verify booking-to-job relationship.
- Prevent invalid or duplicate job creation.

## A7 – Job Execution and Verification

Test cases:

- Operator views assigned jobs.
- Operator starts a job.
- Operator records work progress.
- Operator records actual completed acreage.
- Operator records working hours.
- Operator submits job completion evidence.
- Manager verifies completed work.
- Manager rejects incomplete or incorrect evidence.
- Verify that only approved jobs proceed to billing.

## A8 – Operations Integration

Verify the complete sequence:

```text
Farmer Registration
       |
       v
Field Registration
       |
       v
Machinery Registration
       |
       v
Booking Creation
       |
       v
Scheduling Recommendation
       |
       v
Manager Approval
       |
       v
Job Creation and Assignment
       |
       v
Job Execution
       |
       v
Completion Verification
```

---

# 7. Developer B Testing – Financial and Management Modules

Developer B owns financial management, maintenance, and analytics.

## B1 – Invoice Management

Test cases:

- Generate invoice for a verified job.
- Fetch correct farmer details.
- Fetch correct job details.
- Calculate charges correctly.
- Apply appropriate rental rate.
- Calculate acreage-based charges.
- Calculate any additional charges.
- Verify invoice total.
- Verify invoice status.
- Prevent invoice generation for unverified jobs.

Critical rule:

Invoices must preserve historical rental rate snapshots.

Changing a machinery rental rate must not modify previously generated invoices.

## B2 – Payment Management

Test cases:

- Record payment.
- Support partial payment.
- Support full payment.
- Calculate outstanding balance.
- Update invoice payment status.
- View payment history.
- Reject invalid payment amounts.
- Prevent duplicate payment processing where applicable.

Verify:

```text
Outstanding Amount = Invoice Total - Total Payments
```

The backend must calculate and validate the outstanding amount.

## B3 – Maintenance Management

Test cases:

- Create maintenance record.
- Record maintenance date.
- Record maintenance cost.
- Update maintenance status.
- View maintenance history.
- Mark machinery unavailable during maintenance.
- Restore machinery availability after maintenance completion.

Verify that scheduling cannot allocate machinery during restricted maintenance periods.

## B4 – Fuel Management

Test cases:

- Record fuel usage.
- Associate fuel record with machinery.
- Associate fuel record with job where applicable.
- Calculate fuel expenses.
- View fuel history.
- Validate fuel quantity and cost.
- Display fuel-related reports using database values.

## B5 – Operator Payroll

Test cases:

- Retrieve verified operator working hours.
- Apply configured hourly wage.
- Calculate operator earnings.
- Generate payroll record.
- View payroll history.
- Prevent unverified job hours from being included.
- Verify wage calculations.

Critical rule:

```text
Payroll = Verified Working Hours × Configured Hourly Wage
```

Do not calculate payroll using estimated or unverified working hours.

## B6 – Subsidy Management

Test cases:

- Create subsidy application.
- Associate application with farmer and relevant booking or invoice where applicable.
- Record application amount.
- Update application status.
- Record approved amount.
- Record received amount.
- View subsidy history.
- Prevent pending subsidy amounts from appearing as received income.

Maintain separate values for:

- Applied amount.
- Approved amount.
- Received amount.

Subsidy eligibility and approval must not be assumed.

## B7 – Analytics Dashboard

Test cases:

- Total bookings.
- Completed jobs.
- Available machinery.
- Machinery utilization.
- Total revenue.
- Outstanding payments.
- Maintenance expenses.
- Fuel expenses.
- Operator payroll.
- Subsidy status.

Verify:

- Dashboard values come from backend APIs.
- Calculations use actual database records.
- Date filters work.
- Status filters work.
- Empty states are handled.
- Financial totals are accurate.
- Unauthorized users cannot access owner-only analytics.

Never hardcode dashboard metrics or chart values.

## B8 – Financial Integration

Verify:

```text
Verified Job
    |
    v
Invoice Generation
    |
    v
Payment Recording
    |
    v
Outstanding Balance
    |
    v
Financial Analytics
```

Also verify:

```text
Verified Operator Hours
    |
    v
Payroll Calculation
    |
    v
Payroll Record
    |
    v
Financial Analytics
```

---

# 8. Developer A and B Integration Strategy

Both developers must work using the agreed API contracts and Prisma schema.

Integration must happen in controlled stages.

Do not wait until the end of development to merge both branches.

## 8.1 Branch Strategy

Main branches:

```text
main
 |
 |---- developer-A
 |
 |---- developer-B
```

Rules:

- Foundation is completed on `main`.
- Developer branches are created only after explicit approval.
- Developer A works only on assigned operations modules.
- Developer B works only on assigned financial modules.
- Shared models must follow the agreed ownership and coordination rules.
- Both developers must pull approved changes from `main` regularly.
- Never directly overwrite another developer's work.
- All integration merges must be reviewed and tested.

## 8.2 Integration Checkpoints

### Checkpoint 1 – Farmer and Financial Foundation

After A2 and B2:

Verify:

- Farmer records are accessible where financial records need them.
- Invoice and payment models use the correct relationships.
- Shared IDs and naming conventions match.
- Authentication and role checks work.

### Checkpoint 2 – Booking and Maintenance

After A4 and B4:

Verify:

- Booking records are accessible to relevant financial modules.
- Machinery maintenance status is respected by booking and scheduling.
- Fuel records are correctly associated with machinery.
- Invalid machinery allocations are prevented.

### Checkpoint 3 – Job and Financial Integration

After A6 and B6:

Verify:

- Jobs reference correct bookings.
- Jobs reference correct farmers, fields, machinery, and operators.
- Financial modules use the correct job identifiers.
- Subsidy records do not incorrectly modify invoice or payment totals.

### Checkpoint 4 – Job Verification and Analytics

After A7 and B7:

Verify:

- Verified job data is available to invoice generation.
- Verified operator hours are available to payroll.
- Analytics use actual records.
- Unverified work does not appear as completed financial activity.

### Checkpoint 5 – Final Module Integration

After A8 and B8:

Verify the entire system from registration to financial reporting.

## 8.3 Integration Procedure

For each checkpoint:

1. Review the changes in both branches.
2. Pull the latest approved `main` changes.
3. Check for overlapping file changes.
4. Resolve merge conflicts carefully.
5. Validate Prisma schema and migrations.
6. Generate Prisma Client.
7. Run backend tests.
8. Run frontend tests.
9. Run integration tests.
10. Start both applications.
11. Test the affected workflows manually.
12. Review Git diff.
13. Merge only after successful verification.

Do not use force-push to overwrite another developer's work.

---

# 9. Shared Database and API Integration Rules

Database consistency is critical because both developers depend on shared entities.

## 9.1 Shared Models

The following shared entities require coordination:

- User
- OperatorProfile
- Machinery
- Job
- AuditLog

Developer A and Developer B must not independently modify shared models without discussing the impact.

## 9.2 Database Rules

- Use Prisma migrations.
- Avoid editing migration history manually.
- Preserve existing relationships.
- Use foreign keys where appropriate.
- Use database transactions for multi-step financial operations.
- Prevent duplicate records where uniqueness is required.
- Avoid deleting records that are needed for historical reporting.
- Use appropriate decimal precision for money and measurements.
- Store timestamps consistently.
- Validate all important data before writing to the database.

## 9.3 API Contract Rules

Every API must follow a consistent response structure.

Successful response example:

```json
{
  "success": true,
  "message": "Record retrieved successfully",
  "data": {}
}
```

Error response example:

```json
{
  "success": false,
  "message": "Invalid request",
  "errors": []
}
```

Rules:

- Use appropriate HTTP status codes.
- Validate request bodies.
- Validate route parameters.
- Validate query parameters.
- Handle missing records.
- Handle unauthorized access.
- Handle database errors safely.
- Do not expose stack traces or sensitive information to clients.

---

# 10. Critical Business Rule Testing

These tests are mandatory before the final demonstration.

| Business Rule | Expected Behaviour |
|---|---|
| Farmer ownership | Farmers can access only their permitted records |
| Field area | Registered area remains unchanged after job completion |
| Booking and job | Booking and job remain separate entities |
| Machinery availability | Unavailable machinery cannot be allocated |
| Operator availability | An operator cannot receive conflicting assignments |
| Scheduling | Overlapping allocations are rejected |
| Manager approval | Recommended schedules require approval |
| Job verification | Only verified jobs proceed to billing |
| Invoice snapshot | Historical rental rates remain unchanged |
| Payment | Outstanding balance is calculated correctly |
| Maintenance | Machinery under restricted maintenance cannot be allocated |
| Fuel | Fuel records are linked to the correct machinery |
| Payroll | Only verified hours are included |
| Subsidy | Pending subsidy is not counted as received income |
| Analytics | Metrics are calculated from real database records |
| RBAC | Unauthorized API access is rejected |

The AI coding agent must create automated tests for these rules wherever practical.

---

# 11. End-to-End Testing Scenarios

The following scenarios represent the most important real-world workflows.

## Scenario 1 – Complete Farmer Rental Journey

1. Owner or Manager registers a farmer.
2. Farmer's field is registered.
3. Manager registers available machinery.
4. Farmer requests machinery for a particular field.
5. System checks scheduling availability.
6. System recommends suitable machinery and operator.
7. Manager approves the allocation.
8. Job is created.
9. Operator views the assigned job.
10. Operator executes the work.
11. Operator records actual completed acreage.
12. Operator submits completion evidence.
13. Manager verifies the job.
14. Invoice is generated.
15. Farmer makes a payment.
16. Outstanding balance is updated.
17. Owner views the updated dashboard.

**Expected Result:** The complete rental lifecycle works without manual database changes.

## Scenario 2 – Double Booking Prevention

1. Create a booking for a specific machine.
2. Create another booking for the same machine during an overlapping time.
3. Run scheduling.
4. Attempt to approve the conflicting allocation.

**Expected Result:** The system identifies the conflict and prevents the overlapping allocation.

## Scenario 3 – Machinery Maintenance

1. Select machinery.
2. Create a maintenance record.
3. Mark machinery unavailable during the maintenance period.
4. Attempt to allocate that machinery.
5. Complete maintenance.
6. Restore availability.

**Expected Result:** The machinery cannot be allocated during its restricted maintenance period.

## Scenario 4 – Partial Payment

1. Generate an invoice.
2. Record a partial payment.
3. Verify the outstanding amount.
4. Record another payment.
5. Verify the final balance.

**Expected Result:** Payment history and invoice status are updated accurately.

## Scenario 5 – Operator Payroll

1. Assign a job to an operator.
2. Operator completes the job.
3. Operator submits working hours.
4. Manager verifies the job and hours.
5. Generate payroll.

**Expected Result:** Payroll uses verified working hours and the configured hourly wage.

## Scenario 6 – Role-Based Security

1. Login as OWNER.
2. Access owner dashboard.
3. Login as MANAGER.
4. Access permitted management modules.
5. Login as OPERATOR.
6. Attempt to access another operator's restricted job.
7. Login as FARMER.
8. Attempt to access another farmer's records.

**Expected Result:** Each user accesses only permitted data and functionality.

---

# 12. UI and User Experience Testing

The interface must be tested for functionality and usability.

## 12.1 General UI Checks

- All navigation links work.
- All buttons perform their intended actions.
- Forms accept valid input.
- Forms show validation errors.
- Loading states are displayed.
- Empty states are handled.
- Success and failure messages are displayed.
- Tables display correct records.
- Search and filters work.
- Dialogs and modals work.
- Pagination works where implemented.
- No broken images or missing icons.
- No major browser console errors.

## 12.2 Responsive Testing

Test at:

- Desktop: 1440px.
- Laptop: 1366px.
- Tablet: 768px.
- Mobile: 375px.

Verify:

- Sidebar behaviour.
- Navigation responsiveness.
- Table overflow.
- Form layouts.
- Dashboard cards.
- Dialog sizing.
- Mobile navigation.

## 12.3 Design Consistency

Follow `06-UI-UX-DESIGN-SYSTEM.md`.

Verify:

- Consistent typography.
- Consistent spacing.
- Consistent buttons.
- Consistent forms.
- Consistent cards.
- Consistent tables.
- Consistent status indicators.
- Consistent sidebar and topbar.

Do not introduce Tailwind CSS or a separate design system.

---

# 13. Security Testing

Security must be tested before the final demo.

Verify:

- Passwords are hashed using bcrypt.
- Passwords are never returned by APIs.
- JWT validation works correctly.
- Backend RBAC middleware is applied.
- Users cannot access unauthorized records.
- Request validation prevents invalid input.
- SQL injection risks are mitigated through Prisma's safe query APIs.
- Sensitive information is not logged.
- Environment variables are protected.
- CORS is configured appropriately.
- Authentication errors do not expose sensitive details.
- Financial calculations are performed on the backend.

Never trust values supplied by the frontend for critical calculations such as invoice totals, payment balances, or payroll.

---

# 14. Performance and Reliability Testing

Check:

- Dashboard APIs return within an acceptable time.
- Large tables do not unnecessarily load all records.
- Database queries are efficient.
- Appropriate pagination is implemented.
- Related records are fetched efficiently.
- Duplicate API requests are avoided where practical.
- Loading indicators prevent confusing user interactions.
- Errors are handled without crashing the application.
- Database connection failures are handled gracefully.

Avoid unnecessary optimization that risks breaking core functionality close to the hackathon demonstration.

---

# 15. Final Integration and Release Checklist

The following checklist must be completed before the final demo.

## Repository and Setup

- [ ] All project documentation is updated.
- [ ] Both developer branches are integrated.
- [ ] All merge conflicts are resolved.
- [ ] No unfinished merge remains.
- [ ] `.env.example` is available.
- [ ] No secrets are committed.
- [ ] README contains setup instructions.
- [ ] Git history contains meaningful commits.

## Backend

- [ ] Server starts successfully.
- [ ] PostgreSQL connection works.
- [ ] Prisma Client generates successfully.
- [ ] Migrations apply successfully.
- [ ] Authentication works.
- [ ] RBAC works.
- [ ] All required APIs respond correctly.
- [ ] Validation works.
- [ ] Error handling works.
- [ ] Critical business rules are tested.

## Frontend

- [ ] React application builds successfully.
- [ ] Login works.
- [ ] Role-specific dashboards work.
- [ ] Navigation works.
- [ ] Forms work.
- [ ] Tables work.
- [ ] Search and filters work.
- [ ] API integration works.
- [ ] Loading and error states work.
- [ ] Responsive layout is acceptable.

## Operations

- [ ] Farmer management works.
- [ ] Field management works.
- [ ] Machinery management works.
- [ ] Booking works.
- [ ] Scheduling works.
- [ ] Job assignment works.
- [ ] Job execution works.
- [ ] Job verification works.

## Financial Management

- [ ] Invoice generation works.
- [ ] Payment recording works.
- [ ] Outstanding balance works.
- [ ] Maintenance records work.
- [ ] Fuel records work.
- [ ] Payroll calculation works.
- [ ] Subsidy tracking works.
- [ ] Analytics work.

## Final Verification

- [ ] End-to-end workflows pass.
- [ ] No critical security issue remains.
- [ ] No critical UI issue remains.
- [ ] No critical backend error remains.
- [ ] Test database contains realistic demo data.
- [ ] Application is ready to demonstrate.

---

# 16. Hackathon Demo Strategy

The demonstration should communicate the real agricultural problem, the proposed solution, the technical implementation, and the business value.

Avoid spending most of the demonstration explaining code.

Show a working application and demonstrate how it solves the operational challenges of agricultural machinery rentals.

## 16.1 Suggested Demo Structure

| Section | Suggested Duration |
|---|---:|
| Problem Statement | 45 seconds |
| Solution Introduction | 45 seconds |
| Architecture and Technology | 45 seconds |
| Live Application Demonstration | 3–4 minutes |
| Innovation and Business Impact | 1 minute |
| Closing | 30 seconds |

Adjust the timing according to the actual presentation limit.

## 16.2 Demo Preparation

Prepare realistic demo accounts:

| Role | Purpose |
|---|---|
| OWNER | Business overview and analytics |
| MANAGER | Farmer, machinery, booking and scheduling management |
| OPERATOR | Assigned jobs and job execution |
| FARMER | Booking and rental information |
| MECHANIC | Maintenance workflow, if implemented |

Use non-sensitive demonstration credentials.

Prepare realistic records:

- At least five farmers.
- Multiple registered fields.
- Different machinery categories.
- Several machinery records.
- A mixture of available and unavailable machinery.
- Multiple bookings.
- Assigned and completed jobs.
- Verified job records.
- Generated invoices.
- Partial and completed payments.
- Maintenance records.
- Fuel records.
- Payroll records.
- Subsidy applications.

Ensure all demonstration data is consistent with the database relationships.

## 16.3 Recommended Live Demo Flow

### Step 1 – Introduce the Problem

Explain that agricultural machinery rental businesses often manage operations through phone calls, WhatsApp messages, paper records, and manual scheduling.

This creates challenges such as:

- Double bookings.
- Poor machinery utilization.
- Scheduling conflicts.
- Untracked field operations.
- Delayed payments.
- Limited business visibility.

### Step 2 – Show the Owner Dashboard

Demonstrate:

- Total farmers.
- Total machinery.
- Booking overview.
- Completed jobs.
- Revenue.
- Outstanding payments.
- Machinery utilization.

Explain that the information comes from actual application records.

### Step 3 – Demonstrate Farmer and Field Management

Show how a manager:

- Registers a farmer.
- Adds a field.
- Records field area.
- Views farmer and field information.

Explain how the system maintains accurate field records.

### Step 4 – Demonstrate Machinery Management

Show:

- Machinery categories.
- Machinery details.
- Rental rates.
- Availability.
- Maintenance status.

Explain how machinery information is centralized.

### Step 5 – Demonstrate Smart Booking and Scheduling

This is one of the most important parts of the presentation.

Show:

1. A farmer booking request.
2. Requested machinery category.
3. Requested acreage.
4. Preferred schedule.
5. System availability checks.
6. Machinery and operator recommendations.
7. Manager approval.

Explain how the platform helps reduce double bookings and scheduling conflicts.

Do not claim that recommendations are automatically approved.

### Step 6 – Demonstrate Job Execution

Show:

- Assigned job.
- Operator dashboard.
- Job details.
- Actual completed acreage.
- Working hours.
- Completion evidence.
- Manager verification.

Explain the difference between requested work and actual completed work.

### Step 7 – Demonstrate Invoice and Payment

Show:

- Verified job.
- Generated invoice.
- Rental charges.
- Payment recording.
- Outstanding balance.

Demonstrate partial payment if the feature is implemented.

### Step 8 – Show Advanced Management Features

If implemented and stable, demonstrate:

- Maintenance tracking.
- Fuel tracking.
- Operator payroll.
- Subsidy management.
- Financial analytics.

Do not demonstrate unfinished features as though they are fully functional.

### Step 9 – Close with Business Impact

Explain how Dharti Agri Rentals helps agricultural rental businesses:

- Digitize their operations.
- Reduce scheduling conflicts.
- Improve machinery utilization.
- Track actual field work.
- Manage operator activities.
- Improve payment visibility.
- Make data-driven business decisions.

---

# 17. Demo Failure Prevention

Prepare for unexpected issues.

## Before the Presentation

- [ ] Test the complete demo workflow.
- [ ] Verify internet connectivity if required.
- [ ] Verify database availability.
- [ ] Verify environment variables.
- [ ] Keep the application running before the presentation.
- [ ] Prepare backup demo credentials.
- [ ] Prepare realistic demo data.
- [ ] Test the application on the actual presentation laptop.
- [ ] Keep a backup browser tab ready.
- [ ] Keep a short screen recording as a last-resort backup.
- [ ] Ensure the recording reflects the actual implemented application.

## During the Presentation

- Avoid unnecessary code changes.
- Avoid running database migrations.
- Avoid creating large amounts of data.
- Avoid switching between too many accounts.
- Keep the demonstration focused on the primary workflow.
- Do not claim unsupported features.
- If a minor feature fails, continue with the prepared workflow rather than spending the entire presentation debugging.

---

# 18. Definition of Done

A feature or development phase is complete only when all applicable conditions are satisfied:

1. Backend implementation is complete.
2. Frontend implementation is complete.
3. Database integration is complete.
4. Validation is implemented.
5. Authorization is implemented.
6. Positive test cases pass.
7. Negative test cases pass.
8. Relevant integration tests pass.
9. No critical console or server errors remain.
10. Changes are committed with meaningful commit messages.
11. Documentation is updated where necessary.
12. The developer submits a completion report.

A UI-only implementation must never be marked as a fully completed feature.

---

# 19. AI Coding Agent Instructions

The AI coding agent must follow these rules throughout testing and integration.

## Mandatory Rules

- Read all project documentation before making integration decisions.
- Inspect the existing code before modifying it.
- Preserve the approved architecture.
- Do not introduce microservices.
- Do not introduce Tailwind CSS.
- Do not duplicate shared components or business logic.
- Do not independently change shared Prisma models.
- Do not bypass backend authorization.
- Do not hardcode dashboard data.
- Do not silently change business rules.
- Do not delete working functionality to resolve conflicts.
- Do not skip tests to save time.
- Do not claim success without execution evidence.
- Do not merge unverified code.
- Do not create artificial or empty Git commits.

## Phase Completion Protocol

After every testing or integration phase, the agent must stop and provide:

1. Phase completed.
2. Files created or modified.
3. Database and migration changes.
4. APIs tested.
5. Frontend features tested.
6. Automated tests executed.
7. Test results.
8. Build results.
9. Git commits created.
10. Remaining issues.
11. Next proposed phase.

The agent must explicitly ask for permission before starting the next phase.

**Never automatically proceed to the next phase.**

---

# 20. Final Project Acceptance Criteria

Dharti Agri Rentals is ready for the final hackathon demonstration when:

- All agreed MVP modules are functional.
- Developer A and Developer B work is successfully integrated.
- The complete farmer-to-payment workflow works.
- Machinery and operator scheduling conflicts are prevented.
- Manager approval is enforced.
- Job verification is enforced before billing.
- Invoices preserve historical rental rates.
- Payments and outstanding balances are accurate.
- Payroll uses verified working hours.
- Subsidy application and receipt statuses are separate.
- Analytics reflect actual database records.
- Role-based access is enforced by the backend.
- Critical automated and end-to-end tests pass.
- The frontend and backend build and run successfully.
- The demonstration environment is prepared.

---

# Final Instruction

The objective is not merely to build a visually attractive dashboard.

**Dharti Agri Rentals must demonstrate a working agricultural machinery rental management system with reliable operations, scheduling, job execution, financial tracking, and business intelligence.**

Every feature must be implemented, integrated, tested, and verified before it is presented as complete.

**Build it correctly. Test it thoroughly. Integrate it safely. Demonstrate it confidently.**