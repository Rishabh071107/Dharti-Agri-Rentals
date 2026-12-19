# Dharti Agri Rentals — Database and API Design

## 1. Document Purpose

This document defines the database structure, Prisma ORM conventions, entity relationships, API contracts, validation rules and data integrity requirements for Dharti Agri Rentals.

It acts as the shared technical contract for:

- Database implementation.
- Prisma schema development.
- PostgreSQL relationships.
- Backend API development.
- Frontend-backend integration.
- Developer A and Developer B coordination.
- Database migrations.
- Data validation.
- Transaction management.

**Technology:**
- Database: PostgreSQL
- ORM: Prisma
- Backend: Node.js + Express
- API architecture: REST
- API version: `/api/v1`
- Validation: Zod

**Important:** Both developers must use one shared PostgreSQL database and one shared Prisma schema. Separate developer databases or duplicate models must not be created.

---

# 2. Database Design Principles

The database must follow these principles.

### 2.1 Data integrity

- Every important entity must have a primary key.
- Relationships must use foreign keys.
- Unique constraints must be used where necessary.
- Required fields must be non-nullable.
- Database indexes must support frequently used queries.
- Financial and operational records must preserve their history.

### 2.2 Data consistency

- Use database transactions for multi-step operations.
- Validate business rules in backend services.
- Use appropriate database constraints.
- Avoid duplicated business information.
- Prevent invalid status transitions.

### 2.3 Financial accuracy

- Use PostgreSQL `Decimal` for monetary values.
- Never use floating-point arithmetic for financial calculations.
- Store the rate used when an invoice is generated.
- Preserve payment history.
- Distinguish expected, approved and received subsidy amounts.

### 2.4 Historical data preservation

Changes to current business settings must not unexpectedly alter historical records.

Examples:

- Changing a machinery rental rate must not change an existing invoice.
- Changing an operator's hourly wage must not alter already calculated payroll.
- Updating a farmer's field area must not alter historical job execution records.
- Changing machinery specifications must not erase historical job information.

### 2.5 Shared schema ownership

There must be exactly one Prisma schema:

```text
server/prisma/schema.prisma
```

Both developers must coordinate changes to this file.

---

# 3. Database Entity Overview

The database is divided into logical domains.

| Domain | Main entities | Owner |
|---|---|---|
| Authentication | User | Foundation |
| Farmer management | FarmerProfile | Developer A |
| Field management | FarmerField | Developer A |
| Machinery | Machinery, MachineryCategory | Developer A |
| Booking | Booking | Developer A |
| Scheduling | Allocation or scheduling records | Developer A |
| Job execution | Job, JobEvidence | Developer A |
| Invoicing | Invoice, InvoiceItem | Developer B |
| Payments | Payment | Developer B |
| Maintenance | MaintenanceRecord | Developer B |
| Fuel | FuelRecord | Developer B |
| Payroll | OperatorProfile, PayrollRecord, PayrollItem | Shared / Developer B |
| Subsidies | SubsidyApplication | Developer B |
| Audit | AuditLog | Foundation / shared |

The exact model boundaries can be refined during implementation, but the ownership and business responsibilities must remain consistent.

---

# 4. Entity Relationship Design

## 4.1 High-level ER diagram

```text
                         USER
                          |
             +------------+-------------+
             |            |             |
             v            v             v
        FARMER PROFILE  OPERATOR     OTHER ROLES
             |
       +-----+------+
       |            |
       v            v
    FIELD        BOOKING
                    |
                    v
                  JOB
                    |
           +--------+---------+
           |                  |
           v                  v
        INVOICE          JOB EVIDENCE
           |
           v
         PAYMENT


       MACHINERY
           |
     +-----+----------+----------------+
     |                |                |
     v                v                v
  BOOKING/JOB      MAINTENANCE       FUEL
  ALLOCATION        RECORDS         RECORDS


       OPERATOR
           |
           v
     PAYROLL RECORDS


       MACHINERY PURCHASE
           |
           v
    SUBSIDY APPLICATION
```

This is a conceptual diagram. Exact cardinalities and constraints must follow the Prisma schema.

## 4.2 Important relationships

- A user may have a farmer profile.
- A user may have an operator profile.
- A farmer can own multiple fields.
- A farmer can create multiple bookings.
- A field can be associated with multiple bookings over time.
- A booking can generate an operational job.
- A job can have execution evidence.
- A completed and verified job can generate an invoice.
- An invoice can receive multiple partial payments.
- A machinery record can have multiple maintenance records.
- A machinery record can have multiple fuel records.
- An operator can be assigned multiple jobs over time.
- An operator can have multiple payroll records.
- A machinery purchase may have associated subsidy applications.

---

# 5. Core Database Models

The following model definitions are the intended logical design. They are not a requirement to copy every field blindly. The AI coding agent must reconcile them with the repository and implement a valid, consistent Prisma schema.

## 5.1 User

Purpose: Stores authentication and account information for all system users.

Suggested fields:

| Field | Type | Description |
|---|---|---|
| id | String | Primary key |
| name | String | Full name |
| email | String | Unique email, where applicable |
| phone | String | Contact number |
| passwordHash | String | Hashed password |
| role | UserRole | User role |
| isActive | Boolean | Account status |
| createdAt | DateTime | Creation time |
| updatedAt | DateTime | Last update |

Roles:

```text
OWNER
MANAGER
OPERATOR
FARMER
MECHANIC
```

Rules:

- Email must be unique when supplied.
- Passwords must be hashed using bcrypt.
- Role must be validated on the backend.
- Users must not be able to change their own role through ordinary profile updates.
- Deactivation must prevent further authentication.
- Never store plaintext passwords.

## 5.2 FarmerProfile

Purpose: Stores farmer-specific information.

Suggested fields:

| Field | Type |
|---|---|
| id | String |
| userId | String |
| farmerCode | String |
| address | String |
| village | String |
| district | String |
| state | String |
| preferredLanguage | String |
| createdAt | DateTime |
| updatedAt | DateTime |

Relationship:

```text
User 1 ---- 1 FarmerProfile
FarmerProfile 1 ---- N FarmerField
FarmerProfile 1 ---- N Booking
```

Rules:

- `userId` must reference a valid user.
- A farmer profile must not be created for an unrelated role.
- Farmer-specific data must be protected by resource ownership authorization.

## 5.3 FarmerField

Purpose: Stores agricultural fields registered by farmers.

Suggested fields:

| Field | Type |
|---|---|
| id | String |
| farmerId | String |
| fieldName | String |
| area | Decimal |
| areaUnit | AreaUnit |
| village | String |
| locationDescription | String |
| latitude | Decimal? |
| longitude | Decimal? |
| isActive | Boolean |
| createdAt | DateTime |
| updatedAt | DateTime |

Possible area units:

```text
ACRE
HECTARE
CENT
SQ_METER
BIGHA
```

Rules:

- Every field belongs to a farmer.
- Field area must be positive.
- Store the selected unit.
- Regional units such as bigha must use configurable conversion rules.
- Registered field area must never be overwritten by actual completed job acreage.

## 5.4 MachineryCategory

Purpose: Organizes machinery into categories.

Suggested fields:

| Field | Type |
|---|---|
| id | String |
| name | String |
| description | String? |
| isActive | Boolean |
| createdAt | DateTime |
| updatedAt | DateTime |

Examples:

- Tractor
- Rotavator
- Seed drill
- Combine harvester
- Straw reaper
- Battery sprayer
- Water pump

## 5.5 Machinery

Purpose: Stores agricultural equipment information.

Suggested fields:

| Field | Type |
|---|---|
| id | String |
| categoryId | String |
| machineCode | String |
| name | String |
| brand | String? |
| model | String? |
| registrationNumber | String? |
| specifications | Json? |
| hourlyRate | Decimal? |
| acreageRate | Decimal? |
| status | MachineryStatus |
| purchaseDate | DateTime? |
| createdAt | DateTime |
| updatedAt | DateTime |

Suggested machinery statuses:

```text
AVAILABLE
ALLOCATED
IN_USE
MAINTENANCE
INACTIVE
```

Rules:

- Machinery code must be unique.
- Registration number should be unique when present and applicable.
- Rates must be non-negative.
- An unavailable machine cannot be allocated.
- Rate changes must not alter historical invoices.
- Maintenance availability must be considered by scheduling.

## 5.6 Booking

Purpose: Stores what a farmer requests.

Suggested fields:

| Field | Type |
|---|---|
| id | String |
| bookingNumber | String |
| farmerId | String |
| fieldId | String? |
| machineryCategoryId | String |
| requestedMachineId | String? |
| requestedArea | Decimal |
| areaUnit | AreaUnit |
| preferredDate | DateTime |
| preferredStartTime | DateTime? |
| preferredEndTime | DateTime? |
| locationDescription | String |
| notes | String? |
| status | BookingStatus |
| reviewedById | String? |
| reviewedAt | DateTime? |
| createdAt | DateTime |
| updatedAt | DateTime |

Suggested statuses:

```text
PENDING
APPROVED
REJECTED
CANCELLED
SCHEDULED
IN_PROGRESS
COMPLETED
```

Rules:

- A booking belongs to one farmer.
- A booking may reference a registered field.
- Requested acreage must be stored independently.
- A booking must not be treated as an executed job.
- Only authorized staff may approve or reject bookings.
- Important status changes should be recorded.

## 5.7 Job

Purpose: Stores the actual agricultural work performed.

Suggested fields:

| Field | Type |
|---|---|
| id | String |
| jobNumber | String |
| bookingId | String |
| farmerId | String |
| fieldId | String? |
| machineryId | String |
| operatorId | String |
| scheduledStart | DateTime |
| scheduledEnd | DateTime |
| actualStart | DateTime? |
| actualEnd | DateTime? |
| initialMeterReading | Decimal? |
| finalMeterReading | Decimal? |
| requestedArea | Decimal |
| completedArea | Decimal? |
| areaUnit | AreaUnit |
| status | JobStatus |
| verifiedById | String? |
| verifiedAt | DateTime? |
| createdAt | DateTime |
| updatedAt | DateTime |

Suggested statuses:

```text
ASSIGNED
ACCEPTED
IN_PROGRESS
SUBMITTED
VERIFIED
DISPUTED
CANCELLED
```

Rules:

- A job must reference its originating booking.
- A job must reference assigned machinery and operator.
- Actual completed area must be stored separately from requested acreage.
- Actual start and end times must be validated.
- Only the assigned operator may submit execution details.
- Only authorized users may verify jobs.
- A disputed job must not be treated as verified for invoicing or payroll.

## 5.8 JobEvidence

Purpose: Stores evidence associated with field execution.

Suggested fields:

| Field | Type |
|---|---|
| id | String |
| jobId | String |
| fileUrl | String |
| fileType | String |
| uploadedById | String |
| createdAt | DateTime |

Rules:

- Evidence must reference a valid job.
- Only authorized users may upload evidence.
- File access must be controlled.
- Store file references, not large binary files directly in ordinary relational fields unless explicitly justified.

## 5.9 OperatorProfile

Purpose: Stores operator-specific information.

Suggested fields:

| Field | Type |
|---|---|
| id | String |
| userId | String |
| employeeCode | String |
| hourlyWage | Decimal |
| isAvailable | Boolean |
| createdAt | DateTime |
| updatedAt | DateTime |

Rules:

- Each operator profile belongs to one user.
- Hourly wage must be non-negative.
- Historical payroll must preserve the wage used for its calculation.
- Operator availability must be checked before job allocation.

## 5.10 Invoice

Purpose: Stores the financial charge generated for a verified job.

Suggested fields:

| Field | Type |
|---|---|
| id | String |
| invoiceNumber | String |
| jobId | String |
| farmerId | String |
| subtotal | Decimal |
| discount | Decimal |
| taxAmount | Decimal |
| totalAmount | Decimal |
| paidAmount | Decimal |
| balanceAmount | Decimal |
| status | InvoiceStatus |
| issuedAt | DateTime |
| dueDate | DateTime? |
| createdAt | DateTime |
| updatedAt | DateTime |

Suggested statuses:

```text
DRAFT
ISSUED
PARTIALLY_PAID
PAID
OVERDUE
CANCELLED
```

Rules:

- An invoice must reference a valid job.
- Invoice generation must require a verified job.
- Prevent accidental duplicate invoices for the same billable job.
- Preserve the rate used during invoice generation.
- Calculations must be performed by backend services.
- Financial records must not be silently deleted.

## 5.11 InvoiceItem

Purpose: Stores individual charge details.

Suggested fields:

| Field | Type |
|---|---|
| id | String |
| invoiceId | String |
| description | String |
| quantity | Decimal |
| unit | String |
| unitRate | Decimal |
| total | Decimal |

Rules:

- Store the actual unit rate used.
- Invoice items must remain historically accurate.
- Calculate item totals using decimal arithmetic.
- An invoice may contain multiple charge items where required.

## 5.12 Payment

Purpose: Stores money received against an invoice.

Suggested fields:

| Field | Type |
|---|---|
| id | String |
| paymentNumber | String |
| invoiceId | String |
| amount | Decimal |
| paymentMethod | PaymentMethod |
| paymentReference | String? |
| paidAt | DateTime |
| recordedById | String |
| notes | String? |
| createdAt | DateTime |

Possible payment methods:

```text
CASH
UPI
BANK_TRANSFER
CARD
OTHER
```

Rules:

- Payment amount must be positive.
- Payment must reference an invoice.
- Support partial payments.
- Prevent overpayment unless the business explicitly supports it.
- Preserve payment history.
- Correct errors through an auditable reversal or adjustment process rather than silently overwriting records.

## 5.13 MaintenanceRecord

Purpose: Stores machinery maintenance activities.

Suggested fields:

| Field | Type |
|---|---|
| id | String |
| machineryId | String |
| maintenanceType | String |
| description | String |
| scheduledDate | DateTime? |
| startedAt | DateTime? |
| completedAt | DateTime? |
| cost | Decimal? |
| status | MaintenanceStatus |
| performedBy | String? |
| notes | String? |
| createdAt | DateTime |
| updatedAt | DateTime |

Suggested statuses:

```text
SCHEDULED
IN_PROGRESS
COMPLETED
CANCELLED
```

Rules:

- Maintenance must reference machinery.
- Machines under maintenance must be unavailable for conflicting jobs.
- Maintenance history must be preserved.
- Completion must not automatically erase historical maintenance records.

## 5.14 FuelRecord

Purpose: Tracks fuel usage and expenditure.

Suggested fields:

| Field | Type |
|---|---|
| id | String |
| machineryId | String |
| quantity | Decimal |
| unit | String |
| cost | Decimal |
| fuelDate | DateTime |
| supplier | String? |
| recordedById | String |
| notes | String? |
| createdAt | DateTime |

Rules:

- Fuel entries must reference machinery.
- Quantity and cost must be positive.
- Fuel consumption must not be assumed to be identical across machines.
- Historical entries must remain available for expense analysis.

## 5.15 PayrollRecord

Purpose: Stores operator payroll for a defined period.

Suggested fields:

| Field | Type |
|---|---|
| id | String |
| operatorId | String |
| periodStart | DateTime |
| periodEnd | DateTime |
| totalVerifiedHours | Decimal |
| hourlyRateSnapshot | Decimal |
| grossAmount | Decimal |
| adjustments | Decimal |
| finalAmount | Decimal |
| status | PayrollStatus |
| paidAt | DateTime? |
| createdAt | DateTime |
| updatedAt | DateTime |

Suggested statuses:

```text
DRAFT
CALCULATED
APPROVED
PAID
CANCELLED
```

Rules:

- Only verified job hours contribute to payroll.
- Store the hourly wage snapshot.
- Do not calculate wages from scheduled hours.
- Adjustments must be recorded with a reason and audit history.
- Prevent duplicate payroll processing for the same operator and period unless explicitly supported.

## 5.16 PayrollItem

Purpose: Maintains the job-level breakdown of payroll.

Suggested fields:

| Field | Type |
|---|---|
| id | String |
| payrollRecordId | String |
| jobId | String |
| verifiedHours | Decimal |
| hourlyRateSnapshot | Decimal |
| amount | Decimal |

Rules:

- Each payroll item must reference a verified job.
- The same job must not be included twice in the same payroll calculation.
- Payroll totals must reconcile with their item breakdown and adjustments.

## 5.17 SubsidyApplication

Purpose: Tracks agricultural machinery subsidy applications.

Suggested fields:

| Field | Type |
|---|---|
| id | String |
| machineryId | String? |
| schemeName | String |
| applicationNumber | String? |
| eligibleCost | Decimal |
| subsidyPercentage | Decimal? |
| estimatedAmount | Decimal? |
| approvedAmount | Decimal? |
| receivedAmount | Decimal |
| applicationDate | DateTime? |
| approvalDate | DateTime? |
| receivedDate | DateTime? |
| status | SubsidyStatus |
| notes | String? |
| createdAt | DateTime |
| updatedAt | DateTime |

Suggested statuses:

```text
DRAFT
SUBMITTED
UNDER_REVIEW
APPROVED
REJECTED
RECEIVED
```

Rules:

- Estimated, approved and received amounts must be distinguished.
- Pending applications must not count as received revenue.
- Eligibility depends on the actual applicable scheme.
- Preserve application status history.

## 5.18 AuditLog

Purpose: Records important user actions for accountability.

Suggested fields:

| Field | Type |
|---|---|
| id | String |
| userId | String? |
| action | String |
| entityType | String |
| entityId | String |
| oldValue | Json? |
| newValue | Json? |
| ipAddress | String? |
| createdAt | DateTime |

Examples:

- Booking approved.
- Job verified.
- Invoice generated.
- Payment recorded.
- Payroll approved.
- Machinery marked unavailable.

Rules:

- Important audit records should not be editable by ordinary users.
- Avoid storing passwords, JWTs or unnecessary sensitive information.
- Restrict access to audit history.

---

# 6. Prisma Schema and Enum Conventions

Use Prisma models and enums to maintain consistent database naming.

Suggested enums:

```prisma
enum UserRole {
  OWNER
  MANAGER
  OPERATOR
  FARMER
  MECHANIC
}

enum AreaUnit {
  ACRE
  HECTARE
  CENT
  SQ_METER
  BIGHA
}

enum MachineryStatus {
  AVAILABLE
  ALLOCATED
  IN_USE
  MAINTENANCE
  INACTIVE
}

enum BookingStatus {
  PENDING
  APPROVED
  REJECTED
  CANCELLED
  SCHEDULED
  IN_PROGRESS
  COMPLETED
}

enum JobStatus {
  ASSIGNED
  ACCEPTED
  IN_PROGRESS
  SUBMITTED
  VERIFIED
  DISPUTED
  CANCELLED
}

enum InvoiceStatus {
  DRAFT
  ISSUED
  PARTIALLY_PAID
  PAID
  OVERDUE
  CANCELLED
}

enum PaymentMethod {
  CASH
  UPI
  BANK_TRANSFER
  CARD
  OTHER
}

enum MaintenanceStatus {
  SCHEDULED
  IN_PROGRESS
  COMPLETED
  CANCELLED
}

enum PayrollStatus {
  DRAFT
  CALCULATED
  APPROVED
  PAID
  CANCELLED
}

enum SubsidyStatus {
  DRAFT
  SUBMITTED
  UNDER_REVIEW
  APPROVED
  REJECTED
  RECEIVED
}
```

These enums provide a starting contract. If the implementation needs an additional state, update the documentation and schema consistently.

## 6.1 Common model conventions

Use:

```prisma
id        String   @id @default(cuid())
createdAt DateTime @default(now())
updatedAt DateTime @updatedAt
```

Use `@unique` for identifiers such as:

- Email, when supplied.
- Farmer code.
- Machinery code.
- Booking number.
- Job number.
- Invoice number.
- Payment number.

Use optional unique fields carefully. PostgreSQL allows multiple null values in an ordinary unique column.

Use `Decimal` for monetary and measurement values where precision matters.

---

# 7. Database Indexing Strategy

Indexes should be added for commonly filtered and joined fields.

Suggested indexing:

| Model | Index candidates |
|---|---|
| User | email, role, isActive |
| FarmerProfile | userId, farmerCode |
| FarmerField | farmerId |
| Machinery | categoryId, status, machineCode |
| Booking | farmerId, status, preferredDate |
| Job | bookingId, operatorId, machineryId, status, scheduledStart |
| Invoice | farmerId, jobId, status, issuedAt |
| Payment | invoiceId, paidAt |
| MaintenanceRecord | machineryId, status, scheduledDate |
| FuelRecord | machineryId, fuelDate |
| PayrollRecord | operatorId, periodStart, periodEnd |
| SubsidyApplication | machineryId, status |
| AuditLog | userId, entityType, entityId, createdAt |

Do not create every possible index automatically. Inspect actual query patterns and avoid redundant indexes.

For frequently queried combinations, consider composite indexes.

---

# 8. Critical Data Integrity Rules

## 8.1 Booking, Job and Invoice separation

These three records must remain independent.

```text
BOOKING = Farmer's request
JOB = Actual work performed
INVOICE = Financial charge
```

A booking must not automatically become an invoice.

A job must not be marked verified without the required execution and verification information.

An invoice must not be generated for an unverified job.

## 8.2 Acreage separation

Maintain three independent values:

```text
Registered Field Area
Requested Booking Area
Actual Completed Job Area
```

Do not overwrite one with another.

## 8.3 Scheduling conflict prevention

Before assigning a machine or operator, check the overlap condition:

```text
existingStart < newEnd
AND
existingEnd > newStart
```

Also validate:

- Resource compatibility.
- Operator working hours.
- Travel time.
- Scheduling buffers.
- Machinery maintenance.
- Existing allocations.

Perform allocation checks and writes in a transaction with suitable concurrency protection.

## 8.4 Invoice integrity

Invoice items must preserve:

- Quantity.
- Unit.
- Unit rate.
- Line total.

Do not dynamically calculate historical invoice amounts using the current machinery rate.

## 8.5 Payment integrity

```text
Outstanding Balance =
Invoice Total - Valid Payments
```

The displayed invoice balance must be consistent with the recorded payment history.

## 8.6 Payroll integrity

```text
Wages =
Verified Hours × Hourly Rate Snapshot
```

Scheduled hours and unverified job hours must not be used.

## 8.7 Subsidy integrity

Maintain separate values for:

- Estimated amount.
- Approved amount.
- Received amount.

Pending subsidy must not be treated as actual income.

---

# 9. API Architecture

All backend endpoints must follow:

```text
/api/v1
```

The backend must use a consistent REST API structure.

## 9.1 Authentication APIs

Base path:

```text
/api/v1/auth
```

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/login` | User login | Public |
| POST | `/logout` | Logout | Authenticated |
| GET | `/me` | Current user | Authenticated |
| POST | `/register` | Account registration | According to registration policy |
| POST | `/forgot-password` | Password reset request | Public |
| POST | `/reset-password` | Reset password | Valid reset token |

Registration must not allow an ordinary user to self-assign OWNER or MANAGER roles.

## 9.2 Farmer APIs

Base path:

```text
/api/v1/farmers
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | List farmers |
| POST | `/` | Create farmer |
| GET | `/:id` | Get farmer details |
| PATCH | `/:id` | Update farmer |
| PATCH | `/:id/status` | Update farmer status |
| GET | `/:id/fields` | Get farmer fields |
| GET | `/:id/bookings` | Get farmer bookings |
| GET | `/:id/invoices` | Get farmer invoices |

OWNER and MANAGER have permitted management access. FARMER can only access their own information.

## 9.3 Field APIs

Base path:

```text
/api/v1/fields
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | List accessible fields |
| POST | `/` | Create field |
| GET | `/:id` | Get field |
| PATCH | `/:id` | Update field |
| PATCH | `/:id/status` | Update field status |

## 9.4 Machinery APIs

Base path:

```text
/api/v1/machinery
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | List machinery |
| POST | `/` | Register machinery |
| GET | `/:id` | Machinery details |
| PATCH | `/:id` | Update machinery |
| PATCH | `/:id/status` | Change status |
| GET | `/:id/availability` | Get availability |
| GET | `/:id/maintenance` | Get maintenance history |

## 9.5 Booking APIs

Base path:

```text
/api/v1/bookings
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | List accessible bookings |
| POST | `/` | Create booking |
| GET | `/:id` | Get booking |
| PATCH | `/:id` | Update permitted booking details |
| PATCH | `/:id/approve` | Approve booking |
| PATCH | `/:id/reject` | Reject booking |
| PATCH | `/:id/cancel` | Cancel booking |

## 9.6 Scheduling APIs

Base path:

```text
/api/v1/scheduling
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/calendar` | Get scheduling calendar |
| GET | `/availability` | Check resource availability |
| POST | `/suggestions` | Generate scheduling suggestions |
| POST | `/allocate` | Allocate machinery and operator |
| PATCH | `/allocations/:id` | Update allocation |
| DELETE | `/allocations/:id` | Cancel allocation when permitted |

Scheduling suggestions must not automatically constitute approved allocations.

## 9.7 Job APIs

Base path:

```text
/api/v1/jobs
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | List accessible jobs |
| POST | `/` | Create job from approved booking |
| GET | `/:id` | Job details |
| PATCH | `/:id/assign` | Assign resources |
| PATCH | `/:id/accept` | Operator accepts job |
| PATCH | `/:id/start` | Start job |
| PATCH | `/:id/complete` | Submit execution details |
| PATCH | `/:id/verify` | Verify job |
| PATCH | `/:id/dispute` | Record dispute |
| POST | `/:id/evidence` | Upload job evidence |

Only authorized roles may perform each action.

## 9.8 Invoice APIs

Base path:

```text
/api/v1/invoices
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | List invoices |
| POST | `/generate/:jobId` | Generate invoice |
| GET | `/:id` | Invoice details |
| GET | `/:id/items` | Invoice line items |
| GET | `/:id/payments` | Invoice payments |
| PATCH | `/:id/status` | Update permitted invoice status |

Invoice generation must require a verified job.

## 9.9 Payment APIs

Base path:

```text
/api/v1/payments
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | List payments |
| POST | `/` | Record payment |
| GET | `/:id` | Payment details |
| GET | `/invoice/:invoiceId` | Invoice payment history |

## 9.10 Maintenance APIs

Base path:

```text
/api/v1/maintenance
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | List maintenance records |
| POST | `/` | Create maintenance record |
| GET | `/:id` | Maintenance details |
| PATCH | `/:id` | Update maintenance |
| PATCH | `/:id/complete` | Complete maintenance |

## 9.11 Fuel APIs

Base path:

```text
/api/v1/fuel
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | List fuel records |
| POST | `/` | Create fuel record |
| GET | `/:id` | Fuel record details |
| GET | `/machinery/:machineryId` | Machinery fuel history |

## 9.12 Payroll APIs

Base path:

```text
/api/v1/payroll
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | List payroll records |
| POST | `/calculate` | Calculate payroll |
| GET | `/:id` | Payroll details |
| PATCH | `/:id/approve` | Approve payroll |
| PATCH | `/:id/pay` | Record payroll payment |

Payroll calculation must use verified job execution hours.

## 9.13 Subsidy APIs

Base path:

```text
/api/v1/subsidies
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | List subsidy applications |
| POST | `/` | Create application |
| GET | `/:id` | Application details |
| PATCH | `/:id` | Update application |
| PATCH | `/:id/status` | Update application status |

## 9.14 Analytics APIs

Base path:

```text
/api/v1/analytics
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/owner-dashboard` | Owner dashboard |
| GET | `/manager-dashboard` | Manager dashboard |
| GET | `/revenue` | Revenue summary |
| GET | `/expenses` | Expense summary |
| GET | `/bookings` | Booking statistics |
| GET | `/machinery-utilization` | Machinery utilization |
| GET | `/outstanding-dues` | Farmer dues |
| GET | `/payroll-summary` | Payroll summary |

Analytics must be calculated from actual database records.

---

# 10. API Request and Response Contracts

The following examples establish the expected communication format.

## 10.1 Create booking

Request:

```http
POST /api/v1/bookings
Content-Type: application/json
```

```json
{
  "fieldId": "field_123",
  "machineryCategoryId": "category_123",
  "requestedArea": 2.5,
  "areaUnit": "ACRE",
  "preferredDate": "2026-12-25T00:00:00.000Z",
  "locationDescription": "Example village",
  "notes": "Need machinery for field preparation"
}
```

The farmer identity must be derived from the authenticated user or verified against their ownership. Do not trust a client-supplied farmer ID.

Success response:

```json
{
  "success": true,
  "message": "Booking request submitted successfully",
  "data": {
    "id": "booking_123",
    "status": "PENDING",
    "requestedArea": "2.5",
    "areaUnit": "ACRE"
  }
}
```

## 10.2 Approve booking

Request:

```http
PATCH /api/v1/bookings/booking_123/approve
```

Response:

```json
{
  "success": true,
  "message": "Booking approved successfully",
  "data": {
    "id": "booking_123",
    "status": "APPROVED"
  }
}
```

Only authorized users may approve bookings.

## 10.3 Submit job completion

Request:

```http
PATCH /api/v1/jobs/job_123/complete
Content-Type: application/json
```

```json
{
  "actualStart": "2026-12-25T04:30:00.000Z",
  "actualEnd": "2026-12-25T07:30:00.000Z",
  "initialMeterReading": 120.5,
  "finalMeterReading": 123.5,
  "completedArea": 2.25,
  "areaUnit": "ACRE",
  "notes": "Work completed successfully"
}
```

Response:

```json
{
  "success": true,
  "message": "Job submitted for verification",
  "data": {
    "id": "job_123",
    "status": "SUBMITTED",
    "completedArea": "2.25",
    "areaUnit": "ACRE"
  }
}
```

The backend must verify that the authenticated operator is assigned to the job.

## 10.4 Generate invoice

Request:

```http
POST /api/v1/invoices/generate/job_123
```

Response:

```json
{
  "success": true,
  "message": "Invoice generated successfully",
  "data": {
    "id": "invoice_123",
    "invoiceNumber": "INV-2026-001",
    "subtotal": "4500.00",
    "discount": "0.00",
    "taxAmount": "0.00",
    "totalAmount": "4500.00",
    "paidAmount": "0.00",
    "balanceAmount": "4500.00",
    "status": "ISSUED"
  }
}
```

The numbers are illustrative. The backend must calculate them from verified job information and configured rates.

## 10.5 Record payment

Request:

```http
POST /api/v1/payments
Content-Type: application/json
```

```json
{
  "invoiceId": "invoice_123",
  "amount": "2000.00",
  "paymentMethod": "UPI",
  "paymentReference": "UPI_REFERENCE_123",
  "paidAt": "2026-12-25T10:00:00.000Z"
}
```

Response:

```json
{
  "success": true,
  "message": "Payment recorded successfully",
  "data": {
    "paymentId": "payment_123",
    "invoiceTotal": "4500.00",
    "paidAmount": "2000.00",
    "balanceAmount": "2500.00",
    "invoiceStatus": "PARTIALLY_PAID"
  }
}
```

The backend must calculate the new balance. The client must not submit or determine the authoritative balance.

---

# 11. API Validation Rules

Use Zod schemas for all API inputs.

Validation must cover:

- Required fields.
- Correct data types.
- String length.
- Numeric limits.
- Positive acreage.
- Positive payment amounts.
- Valid dates.
- Valid enum values.
- Existing foreign keys.
- Valid status transitions.
- User permissions.
- Resource ownership.

Examples:

| Input | Validation |
|---|---|
| Farmer name | Required, valid length |
| Phone | Valid configured phone format |
| Field area | Positive decimal |
| Requested acreage | Positive decimal |
| Machinery rate | Non-negative decimal |
| Booking date | Valid date and permitted scheduling window |
| Payment amount | Positive decimal |
| Invoice total | Calculated on backend |
| Payroll hours | Derived from verified job data |
| Subsidy percentage | Within configured allowed range |

Never accept a financial total from the frontend as the authoritative value.

---

# 12. Transaction Management

Prisma transactions must be used when multiple database changes form one business operation.

## 12.1 Booking approval and job creation

If approval and job creation are combined into one operation, use a transaction so that partial creation cannot leave inconsistent records.

## 12.2 Resource allocation

Scheduling allocation must:

1. Check machinery availability.
2. Check operator availability.
3. Check overlapping jobs.
4. Check maintenance conflicts.
5. Save the allocation.
6. Commit only if all checks succeed.

Concurrent allocation requests require appropriate locking or another concurrency-safe strategy. A transaction alone does not automatically prevent every scheduling race condition.

## 12.3 Invoice generation

Invoice generation must:

1. Verify job status.
2. Check that a billable invoice does not already exist.
3. Read the applicable rate snapshot.
4. Calculate invoice items.
5. Create invoice.
6. Create invoice items.
7. Commit the transaction.

## 12.4 Payment recording

Payment recording must:

1. Retrieve the invoice.
2. Validate the payment amount.
3. Prevent invalid overpayment.
4. Create payment record.
5. Recalculate the invoice balance.
6. Update invoice status.
7. Commit the transaction.

Use suitable concurrency controls to prevent simultaneous payments from producing an incorrect balance.

## 12.5 Payroll calculation

Payroll calculation must:

1. Identify the payroll period.
2. Retrieve eligible verified job hours.
3. Apply the appropriate wage snapshot.
4. Create payroll record.
5. Create payroll item breakdown.
6. Prevent duplicate job inclusion.
7. Commit the transaction.

---

# 13. Pagination, Filtering and Sorting

List APIs must support pagination where appropriate.

Recommended query parameters:

```text
?page=1
&limit=10
&search=tractor
&sortBy=createdAt
&sortOrder=desc
&status=AVAILABLE
```

Requirements:

- Default page: 1.
- Default limit: 10.
- Apply a reasonable maximum page size.
- Validate sort fields against an allowlist.
- Do not interpolate arbitrary user input into raw SQL.
- Use database filtering rather than downloading all records and filtering in React.

Examples:

```text
GET /api/v1/farmers?page=1&limit=10&search=Ravi

GET /api/v1/bookings?status=PENDING&page=1

GET /api/v1/machinery?status=AVAILABLE
```

---

# 14. Security and Authorization Rules

All protected API routes must use the shared foundation authentication and authorization middleware.

### Role access overview

| Resource | OWNER | MANAGER | OPERATOR | FARMER | MECHANIC |
|---|---|---|---|---|---|
| Farmer management | Full | Manage | No | Own profile | No |
| Fields | Full | Manage | Limited if assigned | Own fields | No |
| Machinery | Full | Manage | View assigned | View availability where permitted | Maintenance access |
| Bookings | Full | Manage | Assigned context | Own bookings | No |
| Scheduling | Full | Manage | Own assignments | View own booking status | No |
| Jobs | Full | Manage | Assigned jobs | Own job status | No |
| Invoices | Full | Manage | No | Own invoices | No |
| Payments | Full | Manage | No | Own payment records | No |
| Maintenance | Full | Manage | View relevant status | No | Manage permitted records |
| Fuel | Full | Manage | No | No | Limited if assigned |
| Payroll | Full | Manage permitted records | Own permitted summary | No | No |
| Subsidies | Full | Manage | No | No | No |
| Analytics | Full | Operational dashboard | No | No | No |

This is a high-level permission matrix. Detailed permissions must follow `03-USER-ROLES-AND-PERMISSIONS.md`.

Important:

- Role checks must happen on the backend.
- Resource ownership must be verified.
- Never rely on frontend route protection alone.
- Never expose another farmer's records through ID manipulation.
- Validate all state-changing actions.

---

# 15. Developer A and Developer B Database Ownership

Both developers must work on the same database design.

## 15.1 Developer A database ownership

Developer A owns the operational models:

```text
FarmerProfile
FarmerField
MachineryCategory
Machinery
Booking
Job
JobEvidence
```

Developer A also coordinates with the foundation owner for any shared User or OperatorProfile changes.

Responsibilities:

- Farmer data.
- Field data.
- Machinery data.
- Booking records.
- Scheduling and allocations.
- Job execution.
- Job verification.

## 15.2 Developer B database ownership

Developer B owns the supporting and financial models:

```text
Invoice
InvoiceItem
Payment
MaintenanceRecord
FuelRecord
PayrollRecord
PayrollItem
SubsidyApplication
```

Developer B may consume Developer A's records through shared foreign keys and services.

Developer B must not recreate:

- FarmerProfile.
- FarmerField.
- Machinery.
- Booking.
- Job.
- JobEvidence.

## 15.3 Shared models

The following models require coordination:

- User.
- OperatorProfile.
- Machinery.
- Job.
- AuditLog.

Any developer changing a shared model must communicate the proposed schema change and its impact before implementation.

---

# 16. Prisma Migration Strategy

There must be one migration history.

Location:

```text
server/prisma/migrations/
```

Rules:

1. Use Prisma migrations for schema changes.
2. Never manually alter the production database to bypass migrations.
3. Do not rewrite already-applied migrations.
4. Give migrations descriptive names.
5. Run Prisma validation after schema modifications.
6. Generate Prisma Client after schema changes.
7. Test migrations before integration.
8. Review migration conflicts when merging branches.
9. Coordinate simultaneous modifications to shared models.
10. Keep schema and migrations synchronized.

Useful commands:

```bash
npx prisma init
```

```bash
npx prisma validate
```

```bash
npx prisma generate
```

```bash
npx prisma migrate dev --name init
```

```bash
npx prisma migrate dev --name add_farmer_fields
```

```bash
npx prisma migrate status
```

```bash
npx prisma studio
```

For production deployment:

```bash
npx prisma migrate deploy
```

Do not run development migration commands against the production database.

---

# 17. Testing Requirements

## 17.1 Database testing

Test:

- Primary key uniqueness.
- Foreign key relationships.
- Unique constraints.
- Required fields.
- Decimal precision.
- Migration success.
- Relationship integrity.
- Cascade and deletion behavior.

Use deliberate deletion policies. Historical invoices, payments and jobs should not disappear because a related profile is deactivated.

## 17.2 API testing

Test:

- Successful requests.
- Invalid inputs.
- Missing authentication.
- Unauthorized roles.
- Resource ownership.
- Missing records.
- Duplicate records.
- Invalid status transitions.
- Database failures.

## 17.3 Business logic testing

Critical scenarios:

1. Farmer cannot access another farmer's field.
2. Booking cannot be approved by an unauthorized role.
3. A machine cannot be allocated to overlapping jobs.
4. An operator cannot be allocated to overlapping jobs.
5. A machine under maintenance cannot be allocated.
6. A job cannot be invoiced before verification.
7. Duplicate invoices are prevented.
8. Partial payments update the balance correctly.
9. Pending subsidy is not included in received revenue.
10. Payroll uses verified hours only.
11. Changing a machine rate does not alter historical invoices.
12. Changing a field area does not alter historical completed acreage.

---

# 18. Implementation Order

The database and API must follow the project foundation and developer phase sequence.

## Foundation — `main`

Implement:

1. PostgreSQL connection.
2. Prisma setup.
3. Initial shared schema.
4. User model.
5. UserRole enum.
6. Authentication-related database structures.
7. Basic RBAC support.
8. Shared API response format.
9. Common validation and error handling.

## Developer A — `developer-A`

Implement the database and APIs in the following order:

| Phase | Database/API responsibility |
|---|---|
| A1 | Farmer management |
| A2 | Field management |
| A3 | Machinery and categories |
| A4 | Booking management |
| A5 | Scheduling and allocations |
| A6 | Job creation and assignment |
| A7 | Job execution and verification |
| A8 | Operational integration and testing |

## Developer B — `developer-B`

Implement the database and APIs in the following order:

| Phase | Database/API responsibility |
|---|---|
| B1 | Invoices and invoice items |
| B2 | Payments and outstanding dues |
| B3 | Maintenance |
| B4 | Fuel and expenses |
| B5 | Payroll |
| B6 | Subsidy tracking |
| B7 | Analytics |
| B8 | Financial integration and testing |

**Important:** A phase may require a shared model or API dependency. The agent must coordinate it instead of silently modifying another developer's owned module.

---

# 19. AI Coding Agent Instructions

Before implementing database or API functionality, the agent must:

1. Read `01-PROJECT-FOUNDATION.md`.
2. Read `02-BUSINESS-REQUIREMENTS.md`.
3. Read `03-USER-ROLES-AND-PERMISSIONS.md`.
4. Read `04-SYSTEM-ARCHITECTURE.md`.
5. Read this document.
6. Read `06-UI-UX-DESIGN-SYSTEM.md` when implementing frontend integration.
7. Read `foundations.md`.
8. Read the assigned developer plan.
9. Inspect the actual Prisma schema and current migrations.
10. Inspect existing routes, services and controllers before modifying them.

### Strict rules

- Use one PostgreSQL database.
- Use one shared Prisma schema.
- Use Prisma for normal database access.
- Do not duplicate existing models.
- Do not invent a second authentication system.
- Do not trust client-side financial calculations.
- Do not use floating-point arithmetic for money.
- Do not overwrite historical records.
- Do not bypass resource ownership checks.
- Do not bypass request validation.
- Do not hardcode database credentials.
- Do not modify the other developer's modules without coordination.
- Do not rewrite applied migrations.
- Do not skip tests.
- Do not automatically proceed to another phase.

### Mandatory phase completion report

At the end of each phase, report:

- Models added or modified.
- Migrations created.
- API endpoints added or modified.
- Validation schemas implemented.
- Business rules implemented.
- Tests executed.
- Build and Prisma validation results.
- Files changed.
- Git commits created.
- Known issues.

Then stop and wait for explicit user permission.

---

# 20. Final Database and API Principles

The entire application must follow these principles:

1. One shared PostgreSQL database.
2. One shared Prisma schema.
3. One consistent API contract.
4. One authentication and RBAC implementation.
5. Separate Booking, Job and Invoice records.
6. Separate registered, requested and completed acreage.
7. Historical financial data must remain accurate.
8. Scheduling must prevent resource conflicts.
9. All financial calculations must happen on the backend.
10. Transactions must protect multi-step business operations.
11. Developer A owns agricultural operations.
12. Developer B owns finance and supporting operations.
13. Both developers must coordinate shared schema changes.
14. Every phase must be tested and explicitly approved before proceeding.

**Final principle: The database is the shared source of truth for Dharti Agri Rentals. Every module must preserve data integrity, financial accuracy and clear ownership across the entire application.**