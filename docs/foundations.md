# Dharti Agri Rentals — Shared Foundation Implementation

## 1. Purpose

This document defines the mandatory foundation phase for Dharti Agri Rentals.

The foundation must be implemented and verified on the `main` branch before creating `developer-A` and `developer-B`.

The purpose is to establish a stable, shared application that both developers can extend without independently creating or modifying common infrastructure.

**Foundation ownership:** Main branch  
**Development approach:** Sequential, approval-gated implementation  
**Technology stack:** React + Vite, Node.js + Express, Prisma ORM, PostgreSQL

---

## 2. Mandatory execution rules

The AI coding agent must follow these rules throughout the foundation implementation.

1. Read all relevant project documentation before writing code.
2. Inspect the existing repository before creating or modifying files.
3. Implement only the current foundation phase.
4. Do not automatically proceed to the next phase.
5. After completing each phase, stop and present an implementation report.
6. Wait for explicit user approval before proceeding.
7. Never skip a phase or silently combine multiple phases.
8. Do not replace working code unnecessarily.
9. Do not use mock authentication or fake authorization.
10. Do not introduce Tailwind CSS. Use the centralized plain CSS design system.
11. Do not create developer branches until the entire foundation is completed and approved.
12. Do not claim a feature is complete unless it has been implemented and tested.

### Approval protocol

After every phase, provide:

- Phase number and title.
- Implementation summary.
- Files created and modified.
- Database changes, if any.
- Commands executed.
- Tests performed and their results.
- Known issues or incomplete items.
- Git commit hashes created during the phase.
- Confirmation that the next phase has not started.

Then display:

**PHASE COMPLETED — WAITING FOR APPROVAL**

The agent must stop and wait. Only an explicit instruction from the user, such as "Approved, proceed to Phase 2", authorizes the next phase.

---

## 3. Git and branch strategy

### Initial branch

All foundation work must happen on `main`.

```bash
git checkout main
git pull origin main
```

Do not create developer branches during foundation execution.

### Branch creation condition

Create the following branches only after all foundation phases are approved, tested and committed:

```bash
git checkout main
git pull origin main

git checkout -b developer-A
git push -u origin developer-A

git checkout main
git checkout -b developer-B
git push -u origin developer-B
```

Both branches must originate from the same final foundation commit.

The AI agent must verify that both branches contain the same foundation before development begins.

---

## 4. Foundation phases

There are four foundation phases.

### Phase F1 — Repository and project setup

**Objective:** Establish the shared project structure and development environment.

Tasks:

- Inspect the existing repository.
- Create the React + Vite client application.
- Create the Express backend application.
- Configure JavaScript or TypeScript consistently across the project.
- Configure npm scripts.
- Configure environment variable handling.
- Add `.gitignore`.
- Add initial README development instructions.
- Establish a consistent folder structure.
- Configure linting and formatting if appropriate.
- Verify that client and server start successfully.

Expected structure:

```text
client/
  src/
    assets/
    components/
    layouts/
    pages/
    routes/
    services/
    stores/
    styles/
    utils/

server/
  prisma/
  src/
    config/
    middleware/
    modules/
    routes/
    utils/
    validators/
```

Acceptance criteria:

- Client starts successfully.
- Server starts successfully.
- Client can communicate with the backend.
- Environment variables are not committed.
- Folder ownership and module boundaries are documented.

### Phase F2 — PostgreSQL and Prisma foundation

**Objective:** Establish the shared database infrastructure.

Tasks:

- Configure PostgreSQL connection.
- Initialize Prisma.
- Create the initial Prisma schema.
- Configure database environment variables.
- Create the initial migration.
- Verify database connectivity.
- Establish shared enum and model naming conventions.
- Establish timestamp conventions.
- Configure seed scripts for development and testing.

The initial shared schema should account for the following domain entities:

- User
- FarmerProfile
- FarmerField
- Machinery
- OperatorProfile
- Booking
- Job
- Invoice
- Payment
- MaintenanceRecord

Additional models can be introduced in later phases when needed.

Important rules:

- Booking, Job and Invoice must remain separate entities.
- Registered field area must not be overwritten by completed job acreage.
- Monetary values must use appropriate decimal database types.
- Store historical rates or rate snapshots where invoices depend on them.
- Use explicit relationships and foreign keys.
- Use migrations rather than manually modifying the database.

Acceptance criteria:

- Prisma connects to PostgreSQL.
- Initial migration succeeds.
- Prisma client generates successfully.
- Seed script executes successfully.
- Database relationships are validated.

### Phase F3 — Authentication and basic RBAC

**Objective:** Implement shared authentication and basic role-based access control.

Roles:

```text
OWNER
MANAGER
OPERATOR
FARMER
MECHANIC
```

Tasks:

- Implement user registration where permitted.
- Implement login.
- Hash passwords using bcrypt.
- Implement JWT-based authentication.
- Implement token verification middleware.
- Implement role-based authorization middleware.
- Implement logout/token handling according to the selected authentication design.
- Add protected backend routes.
- Add role-aware frontend route protection.
- Add authenticated user context or shared authentication state.
- Prevent unauthorized access to protected resources.
- Return consistent authentication and authorization errors.

Basic authorization requirements:

- OWNER has access to business-wide management and reports.
- MANAGER can manage operational workflows.
- OPERATOR can access assigned jobs and job execution functions.
- FARMER can access their own profile, fields, bookings, jobs and invoices.
- MECHANIC can access permitted maintenance workflows.

Important:

Basic RBAC must be implemented in the backend, not just by hiding frontend buttons.

Resource-level ownership checks must be supported. For example, a farmer must not be able to retrieve another farmer's booking by changing an ID in an API request.

Acceptance criteria:

- Valid login succeeds.
- Invalid credentials are rejected.
- Passwords are never stored in plaintext.
- Protected routes reject unauthenticated requests.
- Role restrictions work on the backend.
- Farmer resource ownership is checked.
- Frontend routes respect the authenticated role.

### Phase F4 — Shared application shell and foundation verification

**Objective:** Establish the shared UI and common backend conventions that both developers will reuse.

Tasks:

- Create the common application layout.
- Create the sidebar and top navigation.
- Create role-based navigation configuration.
- Create reusable buttons, inputs, badges, cards and modal components.
- Configure centralized CSS variables.
- Configure typography and spacing.
- Create shared API client configuration.
- Create consistent API response and error conventions.
- Add basic loading, empty and error states.
- Verify the authentication flow through the actual frontend.
- Run client and server builds.

Design requirements:

- Follow `06-UI-UX-DESIGN-SYSTEM.md`.
- Use centralized plain CSS.
- Reuse shared components.
- Maintain responsive layouts.
- Support English and Hindi localization architecture.
- Do not duplicate shared components inside individual feature modules.

Acceptance criteria:

- All shared components work.
- Login and role-based navigation work.
- Client and server builds pass.
- Backend authentication and authorization tests pass.
- Database migration and seed process work.
- Both developers can use the same shared foundation.

---

## 5. Foundation Git commit policy

The foundation must be developed through meaningful commits.

Suggested commit sequence:

1. `chore: initialize Dharti Agri Rentals repository`
2. `chore: configure React and Express applications`
3. `chore: establish shared application folder structure`
4. `feat: configure PostgreSQL and Prisma`
5. `feat: add initial database models and migrations`
6. `feat: implement authentication and JWT middleware`
7. `feat: implement basic role-based authorization`
8. `feat: create shared application shell and UI components`
9. `test: verify foundation authentication and database workflows`
10. `docs: document foundation setup and development instructions`

These are examples, not artificial commit requirements. Commit only actual, tested and logically complete changes.

---

## 6. Foundation completion checklist

The foundation is complete only when all of the following are true:

- [ ] Repository structure is established.
- [ ] React application works.
- [ ] Express application works.
- [ ] PostgreSQL connection works.
- [ ] Prisma schema and initial migrations work.
- [ ] Authentication is implemented.
- [ ] Basic RBAC is implemented.
- [ ] Backend authorization is tested.
- [ ] Farmer resource ownership checks are tested.
- [ ] Shared UI components are implemented.
- [ ] Centralized CSS system is ready.
- [ ] Common API conventions are established.
- [ ] Client build succeeds.
- [ ] Server checks succeed.
- [ ] Foundation documentation is updated.
- [ ] All foundation phases have received user approval.
- [ ] Foundation changes are committed to `main`.

Only after this checklist is complete may the two developer branches be created.

---

## 7. Handoff contract for Developer A and Developer B

Both developers must:

- Use the existing authentication and RBAC implementation.
- Use the existing Prisma setup and shared database.
- Follow the established API response format.
- Reuse the shared UI components.
- Follow the design system.
- Follow the existing folder and module conventions.
- Never create duplicate authentication systems.
- Never independently recreate common models.
- Coordinate shared schema changes.
- Keep their work inside their assigned modules.
- Test their changes before committing.

The final application must remain a modular monolith using one Express backend and one PostgreSQL database.

**Final instruction to the AI coding agent:** Complete only the foundation phase currently authorized by the user. Never start the next phase without explicit permission.