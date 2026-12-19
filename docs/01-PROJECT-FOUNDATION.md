# Dharti Agri Rentals – Project Foundation Execution Guide

**Project:** Dharti Agri Rentals  
**Team Number:** 20  
**Team Captain:** Rishabh M.  
**Team Members:** Ashwin K, Yalini Sri T.  
**Stack:** React + Vite, Node.js + Express, Prisma ORM, PostgreSQL  
**Architecture:** Modular Monolith  
**Execution Branch:** `main`  
**Development Agent:** Antigravity AI

---

# 1. Purpose of This Document

This document provides the exact instructions for establishing the technical foundation of Dharti Agri Rentals.

The AI coding agent must complete the foundation before either developer starts implementing their assigned modules.

The foundation includes:

1. Repository and project setup.
2. Frontend initialization.
3. Backend initialization.
4. PostgreSQL and Prisma configuration.
5. Authentication.
6. Role-based access control.
7. Shared UI design system.
8. Shared backend infrastructure.
9. Foundation integration and testing.
10. Foundation freeze and approval.

The foundation must be reliable, reusable, and compatible with the parallel development strategy described in:

`docs/09-DEVELOPMENT-AND-TEAM-ALLOCATION.md`

**Important:** This document controls foundation execution. The other documentation files define the product requirements and technical decisions.

---

# 2. Mandatory Instructions for the AI Agent

Before writing code, read the following documents completely:

```text
README.md
docs/01-PROJECT-FOUNDATION.md
docs/02-BUSINESS-REQUIREMENTS.md
docs/03-USER-ROLES-AND-PERMISSIONS.md
docs/04-SYSTEM-ARCHITECTURE.md
docs/05-DATABASE-AND-API-DESIGN.md
docs/06-UI-UX-DESIGN-SYSTEM.md
docs/07-CORE-MODULES.md
docs/08-ADVANCED-FEATURES.md
docs/09-DEVELOPMENT-AND-TEAM-ALLOCATION.md
docs/10-TESTING-INTEGRATION-AND-DEMO.md
```

If any document is missing, report it instead of inventing its contents.

## 2.1 Non-Negotiable Rules

- Work only on the `main` branch during foundation execution.
- Do not create `developer-A` or `developer-B` during foundation implementation.
- Do not implement Developer A's or Developer B's business modules.
- Do not introduce microservices.
- Do not introduce Tailwind CSS.
- Use centralized plain CSS.
- Use Prisma ORM for database access.
- Use PostgreSQL.
- Follow the documented role and permission structure.
- Implement authentication and backend authorization.
- Do not hardcode secrets.
- Do not hardcode business data.
- Do not create unnecessary database models.
- Do not independently change documented business rules.
- Do not delete existing working code without investigating its purpose.
- Do not install unnecessary dependencies.
- Do not create empty or artificial Git commits.
- Do not skip testing.
- Do not claim successful execution without actually running the relevant commands.

## 2.2 Sequential Execution Rule

The foundation consists of eight phases:

```text
F1 → F2 → F3 → F4 → F5 → F6 → F7 → F8
```

Execute only one phase at a time.

After each phase:

1. Stop implementation.
2. Report completed work.
3. List created and modified files.
4. Report database changes.
5. Report commands executed.
6. Report test results.
7. Report errors or unresolved issues.
8. Show the Git commit created.
9. Ask for explicit permission to continue.

Do not automatically proceed to the next phase.

---

# 3. Repository Structure

Establish the following structure, adapting only when an existing repository already has a compatible arrangement.

```text
dharti-agri-rentals/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── layout/
│   │   │   └── ui/
│   │   │
│   │   ├── pages/
│   │   │   └── auth/
│   │   │
│   │   ├── routes/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── utils/
│   │   ├── styles/
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── modules/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
├── docs/
│
├── foundations.md
├── README.md
└── .gitignore
```

## Structure Rules

- Keep frontend and backend separate.
- Organize backend code by modules.
- Keep reusable frontend components in shared folders.
- Keep CSS variables and global styles centralized.
- Keep Prisma schema inside `server/prisma/`.
- Keep database migrations inside `server/prisma/migrations/`.
- Keep shared backend middleware separate from business modules.
- Do not create empty business module implementations just to fill folders.

---

# 4. Technology and Architecture Decisions

## Frontend

- React.
- Vite.
- React Router.
- Plain CSS.
- Axios or an existing suitable HTTP client.
- Context API or another documented shared-state solution where required.

## Backend

- Node.js.
- Express.js.
- Prisma ORM.
- PostgreSQL.
- bcrypt for password hashing.
- JWT for authentication.
- Zod or another agreed validation library.

## Architecture

Use a modular monolith.

```text
React Frontend
      |
      v
Express REST API
      |
      v
Middleware
      |
      v
Business Modules
      |
      v
Prisma ORM
      |
      v
PostgreSQL
```

The foundation must provide shared infrastructure without implementing the complete business modules.

---

# 5. Foundation Phase F1 – Repository and Project Setup

## Objective

Establish the project structure and initialize the frontend and backend applications.

## Tasks

### 5.1 Inspect the Repository

Before making changes:

- Check the current Git branch.
- Check existing files.
- Check whether frontend or backend applications already exist.
- Check existing package managers and lockfiles.
- Check installed dependencies.
- Check existing project configurations.
- Preserve useful existing work.

Do not blindly overwrite an existing project.

### 5.2 Git Verification

Verify:

```bash
git status
git branch
```

The active branch must be:

```text
main
```

If the working tree contains uncommitted user changes, preserve them and request instructions before making potentially destructive changes.

### 5.3 Initialize Frontend

If a React application does not already exist:

- Initialize React using Vite.
- Configure the application entry point.
- Configure the frontend directory structure.
- Install only required dependencies.
- Create a basic application shell.

### 5.4 Initialize Backend

If an Express application does not already exist:

- Initialize Node.js project.
- Install Express.
- Configure the backend entry point.
- Configure basic routing.
- Configure environment variable loading.
- Configure JSON request parsing.
- Configure CORS appropriately.

### 5.5 Root Configuration

Create or update:

- `.gitignore`
- `README.md`
- Root project structure.
- Frontend `.env.example`.
- Backend `.env.example`.

Ensure secrets and generated files are excluded from Git.

### 5.6 Verification

Run the available project scripts after inspecting `package.json`.

Verify:

- Frontend starts.
- Backend starts.
- No critical startup errors.
- Git status is clean apart from intentional changes.

## Completion Criteria

- Frontend initializes successfully.
- Backend initializes successfully.
- Folder structure is established.
- Environment examples exist.
- Git configuration is correct.

## Commit

Suggested:

```bash
git add .
git commit -m "chore(foundation): initialize project structure"
```

After completion, stop and request approval for F2.

---

# 6. Foundation Phase F2 – PostgreSQL and Prisma Setup

## Objective

Establish a reliable database connection and create the minimum shared database foundation.

## Tasks

### 6.1 PostgreSQL Configuration

Configure PostgreSQL connection using environment variables.

Example:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/dharti_agri"
```

Do not commit real credentials.

### 6.2 Install and Configure Prisma

Install the Prisma packages compatible with the project's selected Prisma version.

Initialize Prisma inside the backend directory.

Create:

```text
server/prisma/schema.prisma
```

Configure the PostgreSQL datasource and Prisma generator according to the installed version.

### 6.3 Initial Shared Models

Create only the minimum foundation models required for authentication and authorization.

The foundation should include:

#### User

Suggested fields:

- id
- name
- email
- passwordHash
- role
- isActive
- createdAt
- updatedAt

#### UserRole

Use the documented roles:

```prisma
enum UserRole {
  OWNER
  MANAGER
  OPERATOR
  FARMER
  MECHANIC
}
```

The implementation must use the role enum consistently.

#### OperatorProfile

Create this model only to the extent needed for the shared operator identity and its relationship with User.

Do not prematurely implement payroll or job assignment fields owned by the business modules.

### 6.4 Shared Model Design Rules

- Use appropriate primary keys.
- Add unique constraints to email.
- Use appropriate field types.
- Use timestamps.
- Define relationships carefully.
- Avoid unnecessary duplication.
- Preserve future compatibility with the agreed database design.

Do not implement all business module models in this phase.

Developer A and Developer B will extend their respective models according to `05-DATABASE-AND-API-DESIGN.md`.

### 6.5 Database Migration

Create the initial migration.

Example:

```bash
npx prisma validate
npx prisma generate
npx prisma migrate dev --name foundation_init
```

Use the appropriate package scripts and database configuration.

### 6.6 Prisma Client

Create a reusable Prisma Client instance.

Do not instantiate separate Prisma Clients in every controller or module.

### 6.7 Verification

Test:

- PostgreSQL connection.
- Prisma schema validation.
- Prisma Client generation.
- Initial migration.
- Basic User record creation.
- Unique email constraint.

## Completion Criteria

- PostgreSQL connects successfully.
- Prisma is configured.
- Initial shared schema is created.
- Migration applies successfully.
- Reusable Prisma Client is available.

## Commit

```bash
git add .
git commit -m "feat(database): configure postgres and prisma foundation"
```

Stop and request approval for F3.

---

# 7. Foundation Phase F3 – Authentication

## Objective

Implement secure authentication shared by all future modules.

## Authentication Flow

```text
User
 |
 v
Login Form
 |
 v
POST /api/auth/login
 |
 v
Validate Credentials
 |
 v
Verify Password
 |
 v
Generate Authentication Token
 |
 v
Return Authenticated Response
 |
 v
Frontend Stores Authentication State
 |
 v
Access Protected Routes
```

## Tasks

### 7.1 Password Security

Use bcrypt for password hashing.

Requirements:

- Never store plain-text passwords.
- Hash passwords before storing them.
- Compare submitted passwords using bcrypt.
- Never return passwordHash in API responses.
- Never log passwords.

### 7.2 Registration

Implement:

```http
POST /api/auth/register
```

Validate:

- Name.
- Email.
- Password.
- Role assignment rules.

Important:

Public registration must not allow users to register themselves as OWNER or assign privileged roles.

Use a secure bootstrap process or authorized administrative creation for privileged accounts.

Farmer self-registration and other role-specific registration policies must follow the documented requirements.

### 7.3 Login

Implement:

```http
POST /api/auth/login
```

Requirements:

- Validate email and password.
- Find active user.
- Compare password hash.
- Issue authentication token.
- Return safe user information.
- Return appropriate errors for invalid credentials.

### 7.4 Current User

Implement:

```http
GET /api/auth/me
```

Return the authenticated user's safe profile.

### 7.5 Logout

Implement:

```http
POST /api/auth/logout
```

Use a logout strategy consistent with the implemented token-storage approach.

If using stateless JWT authentication, explain the logout limitation and implement secure token handling appropriate to the selected design.

Do not claim a JWT is invalidated merely because the frontend removes it.

### 7.6 Authentication Middleware

Create reusable middleware:

```text
server/src/middleware/auth.middleware.js
```

Responsibilities:

- Read authentication credentials.
- Verify token.
- Validate token claims.
- Load or establish authenticated user context.
- Reject expired or invalid credentials.
- Attach safe user identity to the request.

### 7.7 Frontend Authentication

Create:

- Login page.
- Authentication context or equivalent state management.
- API service for authentication.
- Protected route foundation.
- Logout interaction.
- Loading and error states.

Use the approved design system.

### 7.8 Authentication Tests

Test:

- Valid registration.
- Duplicate email.
- Invalid email.
- Weak or invalid password.
- Successful login.
- Invalid password.
- Inactive user.
- Missing token.
- Invalid token.
- Expired token.
- Current user endpoint.

## Completion Criteria

- Login works.
- Registration follows role assignment rules.
- Passwords are hashed.
- Authentication middleware works.
- Protected backend endpoints work.
- Frontend authentication state works.
- Authentication tests pass.

## Commit

```bash
git add .
git commit -m "feat(auth): implement authentication foundation"
```

Stop and request approval for F4.

---

# 8. Foundation Phase F4 – Role-Based Access Control

## Objective

Implement the common authorization system used by all business modules.

## Supported Roles

```text
OWNER
MANAGER
OPERATOR
FARMER
MECHANIC
```

Follow the permissions documented in:

`docs/03-USER-ROLES-AND-PERMISSIONS.md`

## Tasks

### 8.1 Authorization Middleware

Create reusable middleware:

```text
server/src/middleware/role.middleware.js
```

Example usage:

```javascript
router.get(
  "/owner-dashboard",
  authenticate,
  authorize("OWNER"),
  controller
);
```

The exact middleware API may differ, but it must remain consistent across modules.

### 8.2 Permission Enforcement

Implement:

- Role validation.
- Role-based route protection.
- Unauthorized response handling.
- Consistent permission checks.
- Backend enforcement.

Do not rely only on frontend navigation restrictions.

### 8.3 Data-Level Authorization

Prepare the architecture for record-level authorization.

Examples:

- Farmers must not access other farmers' restricted records.
- Operators must not access other operators' assigned jobs.
- Managers must not access owner-only functionality.
- Only authorized users can perform administrative actions.

Record-level checks must be implemented by the relevant business modules as they are developed.

### 8.4 Frontend Route Protection

Implement role-aware protected routes.

The frontend should:

- Redirect unauthenticated users to login.
- Restrict pages according to role.
- Display appropriate unauthorized states.
- Avoid rendering restricted navigation options.

### 8.5 Role-Based Navigation

Prepare shared navigation configuration.

Each dashboard and navigation menu must use the documented permissions.

Do not implement complete business dashboards in this phase.

### 8.6 Authorization Tests

Test:

- OWNER access.
- MANAGER access.
- OPERATOR access.
- FARMER access.
- MECHANIC access.
- Missing authentication.
- Invalid roles.
- Unauthorized endpoint access.
- Record ownership enforcement in the available foundation scope.

## Completion Criteria

- Shared authorization middleware works.
- Protected routes work.
- Role-aware frontend navigation works.
- Backend rejects unauthorized requests.
- Role tests pass.

## Commit

```bash
git add .
git commit -m "feat(auth): implement role based access control"
```

Stop and request approval for F5.

---

# 9. Foundation Phase F5 – Shared Frontend Layout and Design System

## Objective

Build the reusable UI foundation required by all future modules.

All future developers must use the same shared components and design system.

Refer to:

`docs/06-UI-UX-DESIGN-SYSTEM.md`

## 9.1 Design Language

Use the approved Odoo-inspired visual language.

### Primary Colors

```css
:root {
  --color-primary: #714B67;
  --color-primary-hover: #5F3D56;
  --color-primary-light: #F3E9F1;

  --color-background: #F8F9FA;
  --color-surface: #FFFFFF;

  --color-text-primary: #1F2937;
  --color-text-secondary: #64748B;

  --color-sidebar: #1E293B;

  --color-success: #16A34A;
  --color-warning: #D97706;
  --color-danger: #DC2626;
  --color-info: #2563EB;

  --color-border: #E5E7EB;
}
```

These variables must be centralized.

### Typography

Use the approved font system:

- Outfit for headings.
- Inter for body text and forms.
- DM Sans for navigation.
- Space Grotesk for metrics.

Use appropriate fallback fonts.

## 9.2 Global CSS

Create:

```text
client/src/styles/
├── variables.css
├── global.css
├── typography.css
└── utilities.css
```

Responsibilities:

- CSS variables.
- Global reset.
- Typography.
- Shared layout utilities.

Do not create duplicate color definitions across feature modules.

## 9.3 Shared Components

Create reusable components under:

```text
client/src/components/ui/
```

Required foundation components:

1. Button.
2. Input.
3. Select.
4. Textarea.
5. Modal.
6. Badge.
7. Card.
8. Table.
9. Loader.
10. EmptyState.
11. ConfirmDialog.
12. FormField.
13. SearchInput.
14. Pagination, if needed.

Create shared layout components under:

```text
client/src/components/layout/
```

Required:

- Sidebar.
- Topbar.
- MainLayout.
- PageHeader.
- DashboardLayout.

Do not build complete feature-specific pages here.

## 9.4 Application Layout

Implement:

- Sidebar navigation.
- Top navigation bar.
- Main content region.
- User profile area.
- Logout action.
- Responsive sidebar behaviour.

Follow the documented 256px sidebar and 64px topbar proportions where appropriate.

## 9.5 Authentication Screens

Create a professional login page.

Design direction:

- Split-screen layout.
- Approximately 48% visual panel.
- Approximately 52% form panel.
- Plum primary accent.
- Agricultural imagery or suitable branded illustration.
- Clear form hierarchy.
- Responsive mobile layout.

Do not use decorative elements that interfere with usability.

## 9.6 Design Restrictions

- No Tailwind CSS.
- No unnecessary component libraries.
- No duplicated CSS.
- No inconsistent color systems.
- No arbitrary inline styling for shared components.
- Use centralized CSS variables.

## 9.7 UI Verification

Verify:

- Desktop layout.
- Laptop layout.
- Tablet layout.
- Mobile layout.
- Button states.
- Form validation appearance.
- Sidebar behaviour.
- Modal behaviour.
- Loading states.
- Empty states.

## Completion Criteria

- Shared design system exists.
- Reusable UI components work.
- Authentication screens follow the design.
- Main layout works.
- CSS is centralized.
- Responsive behaviour is acceptable.

## Commit

```bash
git add .
git commit -m "feat(ui): establish shared design system and layouts"
```

Stop and request approval for F6.

---

# 10. Foundation Phase F6 – Shared Backend Infrastructure

## Objective

Establish backend infrastructure that every future business module can reuse.

## 10.1 Backend Structure

Organize shared infrastructure under:

```text
server/src/
├── config/
├── middleware/
├── modules/
├── routes/
├── utils/
├── validators/
├── app.js
└── server.js
```

## 10.2 Application Configuration

Implement:

- Environment configuration.
- Database configuration.
- CORS configuration.
- JSON parsing.
- Request logging appropriate for development.
- Centralized error handling.
- 404 handling.
- API route registration.

## 10.3 API Version and Prefix

Use a consistent API prefix:

```text
/api
```

All business modules must follow the same prefix.

## 10.4 Health Check

Implement:

```http
GET /api/health
```

Example response:

```json
{
  "success": true,
  "message": "Dharti Agri Rentals API is running",
  "data": {
    "status": "healthy"
  }
}
```

The health check should report database connectivity accurately if it claims the database is healthy.

## 10.5 Error Handling

Create centralized error handling.

Support:

- Validation errors.
- Authentication errors.
- Authorization errors.
- Not found errors.
- Database errors.
- Unexpected server errors.

Never expose internal stack traces to production clients.

## 10.6 Validation Infrastructure

Prepare a reusable validation approach.

All business modules must validate:

- Request bodies.
- Route parameters.
- Query parameters.

Validation must happen before business logic executes.

## 10.7 Response Utilities

Use a consistent response format.

Success:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Failure:

```json
{
  "success": false,
  "message": "Request failed",
  "errors": []
}
```

Avoid multiple inconsistent response formats.

## 10.8 Logging

Implement useful development logs.

Do not log:

- Passwords.
- JWT secrets.
- Full authentication tokens.
- Database credentials.
- Sensitive personal information unnecessarily.

## 10.9 Backend Tests

Test:

- Health endpoint.
- Unknown routes.
- Error middleware.
- Validation middleware.
- Authentication middleware.
- Role middleware.
- Database connectivity.
- API response consistency.

## Completion Criteria

- Shared backend infrastructure works.
- API routing is consistent.
- Error handling works.
- Validation approach is reusable.
- Health check works.
- Backend tests pass.

## Commit

```bash
git add .
git commit -m "feat(server): establish shared backend infrastructure"
```

Stop and request approval for F7.

---

# 11. Foundation Phase F7 – Foundation Integration and Testing

## Objective

Verify that all foundation components work together before freezing the foundation.

This phase is not for implementing new business modules.

## 11.1 Full Authentication Workflow

Test:

```text
Frontend Login
      |
      v
Backend Authentication API
      |
      v
Password Verification
      |
      v
JWT Generation
      |
      v
Frontend Authentication State
      |
      v
Protected Dashboard
```

Verify logout and unauthorized access behaviour as well.

## 11.2 Database Integration

Verify:

- User registration writes to PostgreSQL.
- Password hashes are stored correctly.
- User roles are stored correctly.
- Duplicate email is rejected.
- Prisma relationships work.
- Database connection errors are handled.

## 11.3 Frontend and Backend Integration

Verify:

- Frontend API configuration.
- Login request.
- Authentication response.
- Current user request.
- Protected routes.
- Logout interaction.
- Error messages.
- Loading states.

## 11.4 Role Testing

Create suitable test users for all roles.

Verify that each user receives the correct access and that unauthorized backend requests fail.

## 11.5 Automated Testing

Run all available:

- Backend unit tests.
- Authentication tests.
- Authorization tests.
- Frontend tests.
- API integration tests.
- Build checks.

Do not skip tests merely because some business modules have not yet been implemented.

## 11.6 Build Verification

Run the project's configured build scripts.

Verify:

- Frontend production build.
- Backend startup.
- Prisma validation.
- Prisma Client generation.
- Test execution.

Fix foundation-related failures before continuing.

## 11.7 Manual Testing

Manually verify:

1. Open the application.
2. Navigate to login.
3. Log in with a valid user.
4. Open the appropriate protected page.
5. Refresh the browser.
6. Verify authentication behaviour.
7. Navigate to a restricted page.
8. Verify unauthorized handling.
9. Log out.
10. Verify protected pages are inaccessible.

## Completion Criteria

- Authentication and authorization work end to end.
- Frontend and backend communicate correctly.
- Database integration works.
- Foundation tests pass.
- Production build succeeds.
- No critical errors remain.

## Commit

```bash
git add .
git commit -m "test(foundation): verify shared application foundation"
```

Stop and request approval for F8.

---

# 12. Foundation Phase F8 – Review, Freeze and Approval

## Objective

Prepare the foundation for parallel development.

No Developer A or Developer B branches may be created before this phase is reviewed and explicitly approved.

## 12.1 Final Repository Review

Verify:

- All expected foundation files exist.
- No accidental files are committed.
- No secrets are committed.
- `.gitignore` is correct.
- `.env.example` files are complete.
- Documentation matches implementation.
- No unnecessary dependencies exist.
- No uncommitted changes remain.
- All commits are meaningful.

## 12.2 Database Review

Verify:

- Prisma schema is valid.
- Initial migration is committed.
- Shared models match the approved design.
- Role enum is correct.
- User relationships are correct.
- No business module ownership has been violated.

## 12.3 Architecture Review

Verify:

- Frontend and backend are separated.
- Backend uses modular architecture.
- Shared components are reusable.
- Centralized CSS is used.
- Authentication middleware is reusable.
- Authorization middleware is reusable.
- Database access uses Prisma.
- API response conventions are consistent.

## 12.4 Testing Review

Verify:

- Authentication tests pass.
- Authorization tests pass.
- API tests pass.
- Frontend tests pass.
- Integration tests pass.
- Frontend build succeeds.
- Backend starts successfully.
- Database migrations work.

Report any skipped tests and the reason. Do not describe skipped tests as passed.

## 12.5 Git Review

Verify:

```bash
git status
git log --oneline
git branch
```

The final foundation must be committed to `main`.

Do not create developer branches yet.

## 12.6 Foundation Freeze

Once the foundation passes review:

- Stop modifying shared architecture.
- Document the final folder structure.
- Document authentication conventions.
- Document API conventions.
- Document shared database models.
- Document UI component usage.
- Document environment setup.
- Confirm the branch is ready for parallel development.

## 12.7 Final Approval Report

Provide the following report:

```text
DHARTI AGRI RENTALS – FOUNDATION COMPLETION REPORT

Project:
Team:
Branch:

F1 – Repository Setup:
Status:

F2 – Database and Prisma:
Status:

F3 – Authentication:
Status:

F4 – RBAC:
Status:

F5 – UI Design System:
Status:

F6 – Backend Infrastructure:
Status:

F7 – Integration and Testing:
Status:

F8 – Final Review:
Status:

Frontend Build:
Backend Startup:
Prisma Validation:
Database Migration:
Automated Tests:

Files Created:
Files Modified:
Commits Created:

Unresolved Issues:
Known Limitations:

Foundation Ready for Parallel Development:
YES / NO
```

The agent must then ask:

**"The foundation is complete and reviewed. Do you approve freezing `main` and creating the `developer-A` and `developer-B` branches from this approved commit?"**

Wait for explicit approval.

---

# 13. Creating Developer Branches – Only After Approval

This section is conditional.

Execute it only after the user explicitly approves the foundation freeze and branch creation.

First verify that:

- F1–F8 are complete.
- The foundation is committed.
- The working tree is clean.
- The current branch is `main`.
- The approved commit is available.

Then create:

```bash
git checkout main
git pull origin main

git checkout -b developer-A
git push -u origin developer-A

git checkout main

git checkout -b developer-B
git push -u origin developer-B

git checkout main
```

Both branches must originate from the same approved foundation commit.

Verify:

```bash
git branch
git log --oneline --decorate -5
```

After successful branch creation, provide the branch names and their starting commit hash.

Do not start either developer's feature implementation without the user's next instruction.

---

# 14. Git Commit Strategy

The foundation should target approximately eight meaningful commits, corresponding to the eight phases.

Suggested commit messages:

| Phase | Commit |
|---|---|
| F1 | `chore(foundation): initialize project structure` |
| F2 | `feat(database): configure postgres and prisma foundation` |
| F3 | `feat(auth): implement authentication foundation` |
| F4 | `feat(auth): implement role based access control` |
| F5 | `feat(ui): establish shared design system and layouts` |
| F6 | `feat(server): establish shared backend infrastructure` |
| F7 | `test(foundation): verify shared application foundation` |
| F8 | `docs(foundation): finalize foundation and integration readiness` |

A phase may need more than one commit if it contains multiple independently meaningful changes.

Do not create a commit merely to satisfy a numerical target.

Use the commit convention:

```text
type(scope): short description
```

Allowed types:

- feat
- fix
- test
- docs
- refactor
- style
- chore

---

# 15. Dependencies and Package Management Rules

Before installing dependencies:

1. Inspect the existing package manager.
2. Check existing lockfiles.
3. Check installed package versions.
4. Confirm compatibility.
5. Install only necessary packages.
6. Keep lockfiles synchronized.

Do not mix npm, pnpm, and yarn in the same project without a documented reason.

Do not replace working dependencies merely because another library is available.

Use the versions compatible with the project's current Node.js environment.

---

# 16. Expected Foundation Deliverables

At the end of F8, the repository must contain:

| Deliverable | Expected State |
|---|---|
| React + Vite | Initialized and running |
| Express backend | Initialized and running |
| PostgreSQL | Connected |
| Prisma | Configured |
| Initial database schema | Migrated |
| Authentication | Functional |
| JWT middleware | Functional |
| Password hashing | Functional |
| RBAC | Functional |
| Protected routes | Functional |
| Shared UI components | Implemented |
| Centralized CSS | Implemented |
| Shared backend infrastructure | Implemented |
| Error handling | Implemented |
| API conventions | Established |
| Testing infrastructure | Configured |
| Environment examples | Available |
| Git foundation | Committed to main |
| Documentation | Updated |
| Developer branches | Awaiting explicit approval |

---

# 17. Final Execution Command

The AI coding agent must begin by:

1. Inspecting the repository.
2. Reading every required documentation file.
3. Confirming the active Git branch.
4. Reporting the initial repository state.
5. Identifying missing prerequisites.
6. Proposing the exact F1 implementation plan.

Then execute F1 only.

**Do not execute F2 until F1 is completed and the user explicitly approves continuing.**

Continue using the same stop-and-approval process for every subsequent phase.

---

# Final Rule

The foundation is the shared technical contract for the entire Dharti Agri Rentals project.

Developer A and Developer B must be able to build their assigned modules independently without repeatedly changing authentication, database infrastructure, shared UI components, or backend conventions.

**Build the foundation once. Verify it completely. Freeze it with approval. Then begin parallel development.**