# 03 — User Roles and Permissions
## Dharti Agri Rentals

## 1. Document Purpose

This document defines the roles, responsibilities, access permissions, and authorization rules for Dharti Agri Rentals.

The system follows Role-Based Access Control (RBAC).

Every authenticated user must have an assigned role. The role determines which modules, records, and operations the user can access.

The backend must enforce permissions independently of frontend navigation.

Hiding a button or page in React is not sufficient authorization.

---

## 2. Supported Roles

The platform supports five operational roles:

| Role | Description |
|---|---|
| OWNER | Full business-level access and oversight |
| MANAGER | Daily business and operational management |
| OPERATOR | Assigned agricultural job execution |
| FARMER | Personal fields, bookings, jobs, and payments |
| MECHANIC | Assigned machinery maintenance activities |

If the MVP does not implement a separate Mechanic account, maintenance operations can initially be managed by the Manager.

Role names must remain consistent across the frontend, backend, database, and JWT authorization logic.

---

## 3. Role Hierarchy

```text
                    OWNER
                      |
                   MANAGER
                      |
        ┌─────────────┼─────────────┐
        |             |             |
     OPERATOR       FARMER        MECHANIC
```

This diagram represents operational responsibilities, not automatic permission inheritance.

A Manager must not automatically receive every Owner permission.

An Operator, Farmer, or Mechanic must not access another role's private resources unless explicitly authorized.

---

## 4. OWNER Role

### 4.1 Responsibilities

The Owner is responsible for the entire agricultural rental business.

### 4.2 Permissions

**Dashboard**
- View overall business dashboard.
- View revenue and expense summaries.
- View booking statistics.
- View machinery utilization.
- View outstanding payments.
- View operational performance.

**User Management**
- View users.
- Create or invite users if supported.
- Assign and update permitted roles.
- Activate or deactivate accounts.
- Manage business access.

**Farmer Management**
- View all farmers.
- Create farmer records.
- Update farmer details.
- View farmer booking and payment history.

**Machinery Management**
- View all machinery.
- Add machinery.
- Update machinery information.
- Configure rental rates.
- Update machinery status.

**Booking Management**
- View all bookings.
- View booking history.
- Approve or reject bookings where business policy permits.
- View scheduling information.

**Job Management**
- View all jobs.
- View job execution records.
- Review completed jobs.
- Resolve operational disputes.

**Financial Management**
- View invoices.
- View payments.
- View outstanding balances.
- View operator payroll.
- View business financial reports.

**Maintenance**
- View all maintenance records.
- Create and manage maintenance records.
- Review maintenance expenses.

**Subsidy Management**
- Create subsidy application records.
- View application progress.
- Update permitted application details.
- View claimed, approved, and received amounts.

**Reports**
- View and export authorized business reports.

### 4.3 Restrictions

- Sensitive actions must be recorded in an audit trail where implemented.
- Owner actions must still follow data validation and business rules.
- Financial and historical records must not be silently overwritten.

---

## 5. MANAGER Role

### 5.1 Responsibilities

The Manager coordinates daily business operations.

### 5.2 Permissions

**Dashboard**
- View operational dashboard.
- View pending bookings.
- View today's schedules.
- View active jobs.
- View machine availability.

**Farmer Management**
- Create farmer records.
- View farmer records.
- Update farmer information.
- Manage farmer field information.

**Machinery Management**
- View machinery.
- Register machinery.
- Update machinery details.
- Update operational availability.
- View maintenance information.

**Booking Management**
- View booking requests.
- Approve bookings.
- Reject bookings with a reason.
- Update booking schedules according to permitted business rules.
- Assign machines and operators.
- View scheduling conflicts.

**Job Management**
- View all operational jobs.
- Monitor job progress.
- Review submitted job completion records.
- Handle disputed jobs.
- Update permitted verification statuses.

**Invoice Management**
- Generate invoices from eligible completed jobs.
- View invoices.
- Manage invoice status according to payment records.

**Payment Management**
- Record farmer payments.
- View payment history.
- View outstanding balances.

**Maintenance**
- Create maintenance requests.
- Assign maintenance tasks.
- Update maintenance status where permitted.

**Payroll**
- View operator working hours.
- View calculated payroll records if permitted.

### 5.3 Restrictions

- Cannot change Owner permissions.
- Cannot access unrestricted system-level configuration.
- Cannot silently alter verified financial records.
- Cannot bypass scheduling validation.
- Cannot mark payments as received without recording the corresponding payment transaction.
- Cannot treat unverified operator hours as approved payroll.

---

## 6. OPERATOR Role

### 6.1 Responsibilities

The Operator performs assigned agricultural machinery jobs.

### 6.2 Permissions

**Dashboard**
- View personal dashboard.
- View assigned jobs.
- View upcoming assignments.
- View active job information.

**Job Management**
- View assigned job details.
- View farmer and field details necessary for the job.
- View assigned machinery.
- Start an assigned job.
- Record starting meter readings.
- Record ending meter readings.
- Enter actual completed acreage.
- Record working hours.
- Submit job completion details.
- Upload job photographs where implemented.

**Job History**
- View personal completed job history.
- View job verification status.

**Profile**
- View own profile.
- Update permitted personal details.

### 6.3 Restrictions

An Operator cannot:

- View all business users.
- Approve booking requests.
- Assign machinery to other operators.
- Modify rental rates.
- Generate or edit invoices.
- Record farmer payments.
- View unrestricted business financial reports.
- Change another Operator's assignments.
- Modify verified job records without an authorized correction process.

Operators may only execute jobs assigned to them.

---

## 7. FARMER Role

### 7.1 Responsibilities

The Farmer uses the platform to request machinery and monitor agricultural services.

### 7.2 Permissions

**Dashboard**
- View personal dashboard.
- View own booking summary.
- View upcoming jobs.
- View payment summary.

**Profile**
- View personal profile.
- Update permitted contact information.
- View registered village and address details.

**Field Management**
- View own fields.
- Register a field if self-service registration is enabled.
- Update permitted field details.
- View registered field acreage.

**Booking Management**
- Create machinery booking requests.
- View own bookings.
- View booking status.
- Cancel eligible bookings according to business policy.
- View assigned machine and job information where permitted.

**Job Management**
- View own job records.
- View job completion details.
- Confirm completed work where confirmation is required.
- Raise a dispute regarding a completed job.

**Invoices and Payments**
- View own invoices.
- View payment history.
- View outstanding balances.
- View payment status.

### 7.3 Restrictions

A Farmer cannot:

- View another Farmer's records.
- View internal machinery purchase or maintenance costs.
- View operator payroll.
- Approve bookings.
- Assign machinery.
- Modify job execution records.
- Modify invoices.
- Record payments on behalf of the business unless a specifically authorized payment flow exists.
- Access Owner or Manager dashboards.

---

## 8. MECHANIC Role

### 8.1 Responsibilities

The Mechanic handles machinery servicing and repair activities.

### 8.2 Permissions

**Maintenance Dashboard**
- View assigned maintenance tasks.
- View machinery requiring service.
- View maintenance schedules.

**Maintenance Operations**
- View assigned machine information.
- View reported issues.
- Update maintenance progress.
- Record service details.
- Record replaced parts where implemented.
- Record maintenance completion details.

**Profile**
- View own profile.
- Update permitted personal information.

### 8.3 Restrictions

A Mechanic cannot:

- Approve farmer bookings.
- Assign operators.
- Modify machinery rental rates.
- Generate invoices.
- Record farmer payments.
- View unrestricted business financial information.
- Modify unrelated maintenance records.

---

## 9. Permission Matrix

Legend:

- **Full:** Create, view, update, and manage within role scope.
- **View:** Read-only access.
- **Own:** Only the user's own records.
- **Assigned:** Only records explicitly assigned to the user.
- **Limited:** Restricted operations.
- **No:** No access.

| Module / Action | Owner | Manager | Operator | Farmer | Mechanic |
|---|---|---|---|---|---|
| Business Dashboard | Full | Limited | Own | Own | Assigned |
| User Management | Full | Limited | No | No | No |
| Farmer Management | Full | Full | No | Own | No |
| Field Management | Full | Full | Assigned | Own | No |
| Machinery Management | Full | Full | Assigned | View assigned | Assigned |
| Booking Management | Full | Full | Assigned | Own | No |
| Booking Approval | Full | Full | No | No | No |
| Resource Allocation | Full | Full | No | No | No |
| Job Execution | View | Full | Assigned | View own | No |
| Job Verification | Full | Full | Submit only | Confirm own | No |
| Invoice Management | Full | Full | No | View own | No |
| Payment Management | Full | Full | No | View own | No |
| Operator Payroll | Full | Limited | Own summary if enabled | No | No |
| Maintenance | Full | Full | View assigned status | No | Assigned |
| Subsidy Tracking | Full | Limited | No | No | No |
| Business Reports | Full | Limited | Own activity if enabled | Own history | Own activity if enabled |
| System Configuration | Full | Limited | No | No | No |

The exact permissions must be implemented according to the existing backend authorization model.

---

## 10. Data Ownership and Record Visibility

Record visibility must be enforced at the API and database-query level.

### 10.1 Farmer Data

Farmers may access only their own:

- Profile.
- Fields.
- Bookings.
- Jobs.
- Invoices.
- Payments.

A Farmer must not be able to retrieve another Farmer's records by changing an ID in the API request.

### 10.2 Operator Data

Operators may access only:

- Their own profile.
- Jobs assigned to them.
- Relevant farmer and field information required for assigned work.
- Their permitted job history.

### 10.3 Mechanic Data

Mechanics may access only:

- Their own profile.
- Assigned maintenance tasks.
- Relevant machinery information.

### 10.4 Owner and Manager Data

Owner and Manager access must be checked independently.

The backend must not assume that a Manager has every Owner permission.

---

## 11. Authorization Implementation Rules

### 11.1 Authentication

- Authenticate users before accessing protected resources.
- Preserve the existing JWT authentication architecture.
- Validate authentication tokens on protected backend routes.
- Reject invalid or expired authentication sessions.

### 11.2 Role-Based Middleware

The backend should use reusable authorization middleware.

Conceptual example:

```javascript
authenticateToken
authorizeRoles("OWNER", "MANAGER")
```

Use the actual middleware names and conventions already established in the project.

### 11.3 Resource-Level Authorization

Role authorization alone is insufficient.

Example:

A Farmer may have permission to view bookings, but the backend must verify that the requested booking belongs to that Farmer.

Similarly, an Operator may access a job only when that job is assigned to them.

### 11.4 Frontend Route Protection

The frontend must:

- Protect authenticated routes.
- Redirect unauthenticated users appropriately.
- Display role-specific dashboards.
- Hide unauthorized navigation items.
- Prevent unauthorized UI actions.

The backend remains the final authority for every protected operation.

### 11.5 API Authorization

Every protected endpoint must validate:

1. Authentication.
2. User role.
3. Resource ownership or assignment.
4. Operation-specific permissions.
5. Relevant business rules.

Return appropriate HTTP status codes for unauthorized or forbidden requests.

---

## 12. Security Requirements

- Never trust a role value submitted directly by the frontend.
- Never allow public registration to assign privileged roles.
- Do not expose password hashes or sensitive authentication information.
- Validate ownership before reading or modifying private records.
- Do not allow users to bypass frontend restrictions by calling APIs directly.
- Validate all user-submitted IDs.
- Use backend authorization for sensitive financial and operational actions.
- Keep an audit trail for critical operations where implemented.

---

## 13. Role-Based Dashboard Redirection

After successful login, users should be directed to the appropriate dashboard.

| Role | Destination |
|---|---|
| OWNER | Owner Dashboard |
| MANAGER | Manager Dashboard |
| OPERATOR | Operator Dashboard |
| FARMER | Farmer Dashboard |
| MECHANIC | Maintenance Dashboard |

Use the authenticated user's role returned by the existing authentication flow.

Do not hardcode dashboard access based only on frontend assumptions.

---

## 14. Important Authorization Scenarios

The following cases must be tested.

### Scenario 1 — Farmer Accessing Another Farmer's Booking

Expected result:

- Request is rejected.
- No private booking information is returned.

### Scenario 2 — Operator Accessing an Unassigned Job

Expected result:

- Request is rejected.
- Operator can access only assigned jobs.

### Scenario 3 — Operator Attempting Booking Approval

Expected result:

- Backend rejects the operation.
- Booking remains unchanged.

### Scenario 4 — Manager Attempting Owner-Only Configuration

Expected result:

- Access is denied unless the permission is explicitly granted.

### Scenario 5 — Farmer Attempting to Change Their Role

Expected result:

- Role modification is rejected.
- Role must be assigned through an authorized administrative process.

### Scenario 6 — Mechanic Attempting to Access Payments

Expected result:

- Access is denied.

### Scenario 7 — Unauthenticated User Accessing a Protected API

Expected result:

- Request is rejected with an authentication error.

---

## 15. MVP Authorization Priorities

Implement the following before advanced permission customization.

### Must Have

1. JWT authentication.
2. Role-based backend middleware.
3. Protected frontend routes.
4. Separate dashboards by role.
5. Farmer record ownership validation.
6. Operator job assignment validation.
7. Booking approval restrictions.
8. Invoice and payment authorization.
9. Protected role assignment.

### Should Have

1. Mechanic-specific permissions.
2. Fine-grained Manager permissions.
3. Audit logs for sensitive operations.
4. User activation and deactivation.
5. Advanced permission configuration.

---

## 16. Instructions for AI Coding Agents

Before implementing role-based access:

1. Inspect the existing authentication implementation.
2. Inspect the Prisma User model and role definitions.
3. Inspect JWT payload structure.
4. Inspect existing authorization middleware.
5. Identify protected frontend routes.
6. Identify resource ownership relationships.

During implementation:

- Reuse existing authentication middleware.
- Do not duplicate authorization logic unnecessarily.
- Do not trust frontend role values.
- Validate resource ownership on the backend.
- Keep role names consistent.
- Preserve existing authentication contracts.
- Avoid changing database models unless the approved database design requires it.

After implementation:

- Test each role independently.
- Test unauthorized API access.
- Test resource ownership.
- Test role-specific navigation.
- Verify that privileged actions are protected.

**End of User Roles and Permissions Document**