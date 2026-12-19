# 07 – Core Modules

## Dharti Agri Rentals – Core Module Specifications

**Project:** Dharti Agri Rentals  
**Document:** Core Modules and Functional Workflows  
**Version:** 1.0  
**Architecture:** Modular Monolith  
**Frontend:** React + Vite  
**Backend:** Node.js + Express  
**ORM:** Prisma  
**Database:** PostgreSQL  
**Styling:** Centralized Plain CSS

---

# 1. Purpose of This Document

This document defines the functional specifications of every major module in Dharti Agri Rentals.

It explains:

- What each module is responsible for.
- What operations users can perform.
- How modules communicate with one another.
- What business rules must be enforced.
- What data must be stored.
- What constitutes a completed feature.
- Which modules belong to Developer A and Developer B.

All developers and AI coding agents must follow these specifications.

Do not implement modules independently without considering their dependencies and shared data.

---

# 2. Core Application Modules

The application is divided into the following modules:

| No. | Module | Primary Responsibility |
|---|---|---|
| 1 | Authentication | Login, registration and session management |
| 2 | Farmer Management | Farmer profiles and contact information |
| 3 | Field Management | Farmer land and field records |
| 4 | Machinery Management | Equipment registration and availability |
| 5 | Booking Management | Farmer machinery rental requests |
| 6 | Scheduling & Allocation | Machine and operator allocation |
| 7 | Job Management | Actual execution and verification |
| 8 | Invoice Management | Generate bills for completed work |
| 9 | Payment Management | Record and track payments |
| 10 | Maintenance Management | Equipment servicing and repair |
| 11 | Fuel Management | Diesel and fuel consumption records |
| 12 | Operator Payroll | Calculate operator wages |
| 13 | Subsidy Management | Track agricultural machinery subsidy applications |
| 14 | Analytics Dashboard | Business performance and operational insights |

Authentication and basic RBAC must be established during the foundation stage on the `main` branch before the two developers begin parallel module development.

---

# 3. Authentication Module

**Priority:** Critical  
**Primary ownership:** Foundation on `main`

## 3.1 Objective

Provide secure authentication and role-based access to the application.

## 3.2 Features

- User login using email and password.
- Password hashing using bcrypt.
- JWT-based authentication.
- Logout and session handling.
- Protected frontend routes.
- Protected backend endpoints.
- Role-based dashboard redirection.
- Employee account creation by authorized users.
- Account activation and deactivation.

## 3.3 Supported Roles

- OWNER
- MANAGER
- OPERATOR
- FARMER
- MECHANIC

## 3.4 Login Workflow

1. User opens the login page.
2. User enters email and password.
3. Frontend sends credentials to the backend.
4. Backend validates the credentials.
5. Backend verifies the password hash.
6. Backend issues an authentication token.
7. Frontend stores the token according to the agreed authentication strategy.
8. User is redirected to the appropriate dashboard.

## 3.5 Business Rules

- Passwords must never be stored in plain text.
- Disabled accounts cannot authenticate.
- Every protected API must verify authentication.
- Every protected operation must verify the user's role.
- Frontend route protection must not replace backend authorization.
- Users must not be able to change their own role through ordinary profile updates.

## 3.6 Acceptance Criteria

- All supported roles can authenticate using valid credentials.
- Invalid credentials return an appropriate error.
- Unauthorized users cannot access protected APIs.
- Users are redirected to the correct dashboard.
- Role restrictions work on both frontend and backend.

---

# 4. Farmer Management Module

**Priority:** Critical  
**Owner:** Developer A – Phase 1

## 4.1 Objective

Maintain a centralized database of farmers who rent agricultural machinery.

## 4.2 Features

- Register new farmers.
- View all farmers.
- Search farmers by name, phone number or village.
- View individual farmer profiles.
- Edit farmer information.
- Activate or deactivate farmer accounts.
- View farmer booking history.
- View outstanding balances.
- View associated fields.

## 4.3 Farmer Information

Each farmer profile should contain:

- Full name.
- Phone number.
- Email (optional).
- Village.
- Address.
- District.
- State.
- Preferred language.
- Registration date.
- Account status.
- Associated user account, if the farmer has login access.

## 4.4 Farmer Workflow

1. Manager opens Farmer Management.
2. Manager selects Add Farmer.
3. Manager enters farmer details.
4. Backend validates the information.
5. Farmer record is saved.
6. The farmer becomes available for field registration and booking.

## 4.5 Business Rules

- Phone number must be validated.
- Duplicate farmer records should be prevented or flagged.
- Deactivated farmers cannot create new bookings.
- Historical bookings and invoices must remain available even if a farmer is deactivated.
- Farmer records must not be permanently deleted when they have associated transactions.

## 4.6 Acceptance Criteria

- Manager can create, edit and search farmer records.
- Farmer details are persisted in PostgreSQL.
- Duplicate records are handled appropriately.
- Farmer profiles display related fields and booking history.
- Unauthorized roles cannot modify farmer information.

---

# 5. Field Management Module

**Priority:** Critical  
**Owner:** Developer A – Phase 2

## 5.1 Objective

Maintain accurate records of agricultural fields owned or managed by farmers.

A farmer may have multiple fields in different villages or locations.

## 5.2 Features

- Register a field.
- Edit field information.
- View all fields belonging to a farmer.
- Search fields.
- Store field location.
- Store field area and measurement unit.
- View field booking history.
- Select a field when creating a booking.

## 5.3 Field Information

Each field should contain:

- Field name or identifier.
- Farmer ID.
- Village or location.
- Area.
- Area measurement unit.
- Optional GPS coordinates.
- Optional notes.
- Created date.
- Active status.

## 5.4 Supported Area Units

The application should support:

- Acre
- Hectare
- Cent
- Square metre
- Bigha, where configured

**Important:** Bigha conversion varies by region. Never assume one universal conversion value.

Store the selected unit and use a configurable conversion system when conversion is required.

## 5.5 Field Workflow

1. Manager opens a farmer profile.
2. Manager selects Add Field.
3. Manager enters the field name, location and area.
4. Manager selects the measurement unit.
5. Backend validates and saves the field.
6. Field becomes available during booking creation.

## 5.6 Critical Business Rules

Three different area values must be maintained:

1. **Registered Field Area:** The farmer's recorded land area.
2. **Requested Area:** The area the farmer wants machinery service for.
3. **Actual Completed Area:** The area the operator actually serviced.

These values must never overwrite one another.

For example:

- Registered field area: 5 acres.
- Requested service area: 4 acres.
- Actual completed area: 3.5 acres.

The application must preserve all three values.

## 5.7 Acceptance Criteria

- A farmer can have multiple fields.
- Every field belongs to a valid farmer.
- Area and unit are stored correctly.
- Field history remains available.
- Actual job measurements do not modify registered field area.

---

# 6. Machinery Management Module

**Priority:** Critical  
**Owner:** Developer A – Phase 3

## 6.1 Objective

Maintain an inventory of agricultural machinery available for rental.

## 6.2 Machinery Categories

Examples:

- Tractor
- Rotavator
- Cultivator
- Seed Drill
- Combine Harvester
- Straw Reaper
- Battery Sprayer
- Water Pump
- Power Tiller
- Other agricultural equipment

Categories must be manageable rather than hardcoded.

## 6.3 Machinery Information

Each machinery record should contain:

- Machinery name.
- Machinery category.
- Registration or identification number.
- Brand.
- Model.
- Purchase date.
- Purchase price.
- Capacity.
- Supported operation.
- Rental rate.
- Rental rate unit.
- Current status.
- Optional image.
- Notes.

## 6.4 Machinery Status

- AVAILABLE
- RESERVED
- IN_USE
- UNDER_MAINTENANCE
- INACTIVE

## 6.5 Features

- Add machinery.
- Edit machinery details.
- View machinery inventory.
- Search and filter machinery.
- Manage machinery categories.
- Update machinery availability.
- View machinery booking history.
- View machinery maintenance history.
- View machinery utilization.

## 6.6 Business Rules

- Every machine must belong to a valid category.
- A machine under maintenance cannot be allocated.
- An inactive machine cannot be booked.
- Machinery status must be updated based on operational events.
- A machine cannot be allocated to overlapping approved jobs.
- Rental rate changes must not modify previously generated invoices.

## 6.7 Acceptance Criteria

- Managers can register and update machinery.
- Machinery can be filtered by category and status.
- Availability is reflected correctly.
- Maintenance status prevents allocation.
- Historical rental information remains accessible.

---

# 7. Booking Management Module

**Priority:** Critical  
**Owner:** Developer A – Phase 4

## 7.1 Objective

Allow farmers or managers to create machinery rental requests.

A booking represents what the farmer requested, not what was ultimately completed.

## 7.2 Features

- Create a booking.
- Select farmer.
- Select farmer's field.
- Select machinery category.
- Enter requested area.
- Select preferred date.
- Select preferred time.
- Add optional notes.
- View booking history.
- Track booking status.
- Cancel eligible bookings.
- Approve or reject booking requests.

## 7.3 Booking Information

- Booking ID.
- Farmer ID.
- Field ID.
- Requested machinery category.
- Requested area.
- Area unit.
- Preferred date.
- Preferred start time.
- Preferred end time.
- Optional machine preference.
- Optional notes.
- Booking status.
- Created date.
- Manager remarks.

## 7.4 Booking Status

- PENDING
- APPROVED
- REJECTED
- CANCELLED
- CONVERTED_TO_JOB

## 7.5 Booking Workflow

1. Farmer submits a machinery request.
2. Booking is saved with PENDING status.
3. Manager receives the request.
4. Manager reviews farmer, field, machinery and requested area.
5. Manager approves or rejects the request.
6. If approved, the request proceeds to scheduling and allocation.
7. An approved booking is converted into a job when allocation is confirmed.

## 7.6 Important Business Rules

- A booking must reference a valid farmer and field.
- The selected field must belong to the selected farmer.
- Requested area must be positive.
- Requested area must not exceed the registered field area unless an authorized manager explicitly handles a valid exception.
- A booking must not automatically become an invoice.
- Rejected and cancelled bookings must not generate jobs.
- Booking history must be preserved.

## 7.7 Acceptance Criteria

- Farmers can submit booking requests.
- Managers can approve and reject requests.
- Booking status updates correctly.
- Invalid farmer-field combinations are rejected.
- Approved requests can proceed to scheduling.
- Booking details remain unchanged when job completion values are recorded separately.

---

# 8. Scheduling and Allocation Module

**Priority:** Critical  
**Owner:** Developer A – Phase 5

## 8.1 Objective

Help managers allocate suitable machinery and operators to approved bookings.

The system should suggest suitable scheduling options, but the Manager must approve the final allocation.

## 8.2 Features

- View daily and weekly schedules.
- View machine availability.
- View operator availability.
- Allocate machinery.
- Assign operators.
- Suggest available time slots.
- Detect scheduling conflicts.
- Account for estimated travel time.
- Account for preparation and buffer time.
- Reschedule jobs.
- View schedule by machine or operator.

## 8.3 Scheduling Inputs

- Approved booking.
- Required machinery category.
- Requested date and time.
- Estimated job duration.
- Machine availability.
- Operator availability.
- Operator shift.
- Existing reservations.
- Travel time.
- Maintenance periods.

## 8.4 Scheduling Conflict Detection

The system must prevent overlapping reservations.

Use the following overlap condition:

`existingStart < newEnd AND existingEnd > newStart`

If this condition is true, the two reservations overlap.

Check conflicts for:

1. Machinery.
2. Operator.
3. Existing approved jobs.
4. Maintenance periods.
5. Operator shift availability.

## 8.5 Allocation Workflow

1. Manager opens an approved booking.
2. System identifies compatible machinery.
3. System checks machine availability.
4. System checks operator availability.
5. System calculates estimated travel and buffer time.
6. System displays suitable scheduling suggestions.
7. Manager selects a suitable option.
8. Manager confirms allocation.
9. Job is created with the allocated machine and operator.
10. Schedule is updated.

## 8.6 Business Rules

- One machine cannot serve two overlapping jobs.
- One operator cannot be assigned to overlapping jobs.
- Machines under maintenance cannot be allocated.
- Operators must be active and eligible.
- Travel time must be considered when calculating feasible schedules.
- The system must not automatically confirm a suggestion without manager approval.
- Rescheduling must revalidate all conflicts.

## 8.7 Acceptance Criteria

- Managers can view a schedule.
- The system identifies machine conflicts.
- The system identifies operator conflicts.
- Maintenance periods block allocation.
- Suitable scheduling suggestions are displayed.
- Final allocation requires manager confirmation.

---

# 9. Job Management Module

**Priority:** Critical  
**Owner:** Developer A – Phases 6 and 7

## 9.1 Objective

Track the actual execution of agricultural machinery services.

A job represents what the business actually performs after a booking is approved and allocated.

## 9.2 Job Information

- Job ID.
- Booking ID.
- Farmer ID.
- Field ID.
- Machinery ID.
- Operator ID.
- Scheduled date.
- Scheduled start time.
- Scheduled end time.
- Actual start time.
- Actual end time.
- Starting meter reading.
- Ending meter reading.
- Requested area.
- Actual completed area.
- Job status.
- Operator remarks.
- Farmer verification.
- Completion evidence.

## 9.3 Job Status

- ASSIGNED
- READY
- IN_PROGRESS
- COMPLETED
- PENDING_VERIFICATION
- VERIFIED
- DISPUTED
- CANCELLED

## 9.4 Operator Features

Operators should be able to:

- View assigned jobs.
- View job details.
- View farmer and field information.
- Start a job.
- Record starting meter reading.
- End a job.
- Record ending meter reading.
- Enter actual completed acreage.
- Upload job photographs.
- Add remarks.
- Submit the job for verification.

## 9.5 Job Execution Workflow

1. Manager allocates machinery and operator.
2. Operator sees the assigned job.
3. Operator opens the job details.
4. Operator starts the job.
5. Actual start time and starting meter reading are recorded.
6. Operator performs the agricultural service.
7. Operator ends the job.
8. Ending meter reading is recorded.
9. Operator enters actual completed area.
10. Operator uploads evidence and remarks.
11. Job moves to PENDING_VERIFICATION.
12. Farmer or Manager verifies the work.
13. Job becomes VERIFIED or DISPUTED.

## 9.6 Farmer Verification

Farmers should be able to:

- View completed job details.
- View actual serviced area.
- View submitted photographs.
- Confirm completed work.
- Raise a dispute with a reason.

If a farmer does not have application access, an authorized Manager can perform verification with an appropriate audit record.

## 9.7 Critical Business Rules

- Only the assigned operator or an authorized manager can update job execution details.
- A job cannot be started before it is assigned.
- Ending time must be later than starting time.
- Meter readings must be valid and logically consistent.
- Actual completed area must be positive.
- Actual completed area must not exceed the registered field area without an authorized exception.
- Job completion must not overwrite registered field area.
- Disputed jobs must not automatically generate final invoices.
- Job verification must be auditable.

## 9.8 Acceptance Criteria

- Operators can view only their assigned jobs.
- Operators can start and complete jobs.
- Actual readings and completed area are saved.
- Evidence can be uploaded and viewed by authorized users.
- Farmers or managers can verify jobs.
- Disputed jobs are clearly identified.
- Verified jobs can proceed to invoice generation.

---

# 10. Invoice Management Module

**Priority:** Critical  
**Owner:** Developer B – Phase 1

## 10.1 Objective

Generate accurate invoices for verified agricultural services.

## 10.2 Features

- Generate invoice from a verified job.
- Calculate charges.
- Apply additional charges where configured.
- Apply discounts where authorized.
- View invoice details.
- Download or print invoice.
- Track invoice status.
- View farmer invoice history.

## 10.3 Invoice Information

- Invoice number.
- Farmer ID.
- Job ID.
- Invoice date.
- Machinery/service description.
- Actual completed area.
- Rate.
- Rate unit.
- Additional charges.
- Discount.
- Tax, if applicable.
- Total amount.
- Paid amount.
- Outstanding amount.
- Invoice status.

## 10.4 Invoice Calculation

For an area-based rental:

`Service Amount = Actual Completed Area × Rate Per Unit`

Example:

- Actual completed area: 3.5 acres.
- Rate: ₹1,500 per acre.

`Service Amount = 3.5 × 1500 = ₹5,250`

Final amount:

`Final Amount = Service Amount + Additional Charges - Discounts + Applicable Taxes`

## 10.5 Invoice Workflow

1. Job becomes VERIFIED.
2. Manager opens the completed job.
3. System retrieves actual completed area.
4. System retrieves the applicable rental rate.
5. Invoice amount is calculated.
6. Manager reviews the invoice.
7. Invoice is generated.
8. Invoice becomes available in farmer records.
9. Payment module tracks collections.

## 10.6 Business Rules

- Only verified jobs can generate final invoices.
- One job must not accidentally generate duplicate invoices.
- Invoice rates must be stored as a historical snapshot.
- Later machinery rate changes must not modify existing invoices.
- Invoice totals must be calculated on the backend.
- An invoice must preserve the actual completed area used for billing.
- Issued invoices must not be silently overwritten.

## 10.7 Acceptance Criteria

- Verified jobs can generate invoices.
- Invoice calculations are correct.
- Historical rates are preserved.
- Duplicate invoices are prevented.
- Invoice status is updated according to payment activity.

---

# 11. Payment Management Module

**Priority:** Critical  
**Owner:** Developer B – Phase 2

## 11.1 Objective

Record farmer payments and maintain accurate outstanding balances.

## 11.2 Features

- Record full payments.
- Record partial payments.
- Support multiple payments against one invoice.
- Record payment method.
- Record transaction reference.
- View payment history.
- View outstanding balances.
- Generate payment receipts.
- Track overdue invoices.

## 11.3 Supported Payment Methods

- CASH
- UPI
- BANK_TRANSFER
- OTHER

## 11.4 Payment Information

- Payment ID.
- Invoice ID.
- Farmer ID.
- Amount.
- Payment date.
- Payment method.
- Transaction reference.
- Recorded by.
- Remarks.

## 11.5 Payment Workflow

1. Farmer makes a payment.
2. Manager records the payment.
3. Backend validates the amount.
4. Payment record is created.
5. Invoice paid amount is recalculated.
6. Outstanding balance is updated.
7. Invoice status is updated.

## 11.6 Payment Calculation

`Outstanding Amount = Invoice Total - Total Successful Payments`

Example:

- Invoice total: ₹5,250.
- First payment: ₹2,000.
- Second payment: ₹1,500.

`Paid Amount = ₹3,500`

`Outstanding Amount = ₹1,750`

## 11.7 Payment Status

Invoice status should support:

- UNPAID
- PARTIALLY_PAID
- PAID
- OVERDUE
- CANCELLED

Payment records should separately maintain whether a payment is valid, reversed or otherwise adjusted.

## 11.8 Business Rules

- Payment amount must be greater than zero.
- Payments must be associated with valid invoices.
- Total successful payments must not exceed the invoice amount unless an explicitly supported advance or credit workflow exists.
- Payment history must never be deleted to hide financial activity.
- Corrections must be auditable.
- Invoice balances must be calculated consistently using successful payments.

## 11.9 Acceptance Criteria

- Managers can record payments.
- Partial payments are supported.
- Outstanding balances are calculated correctly.
- Multiple payments are associated with one invoice.
- Payment history is visible.
- Financial corrections are auditable.

---

# 12. Maintenance Management Module

**Priority:** Advanced  
**Owner:** Developer B – Phase 3

## 12.1 Objective

Track machinery servicing, repairs and maintenance schedules.

## 12.2 Features

- Create maintenance records.
- Record routine servicing.
- Record breakdowns.
- Record repair costs.
- Record spare parts.
- Assign maintenance responsibility.
- Track maintenance status.
- Mark machinery unavailable during maintenance.
- View maintenance history.

## 12.3 Maintenance Information

- Machinery ID.
- Maintenance type.
- Description.
- Reported date.
- Scheduled date.
- Start date.
- Completion date.
- Estimated cost.
- Actual cost.
- Spare parts used.
- Maintenance status.
- Remarks.

## 12.4 Maintenance Status

- SCHEDULED
- IN_PROGRESS
- COMPLETED
- CANCELLED

## 12.5 Workflow

1. Manager creates a maintenance record.
2. Machine is marked unavailable when maintenance begins or when a blocking maintenance window is scheduled.
3. Maintenance work is performed.
4. Actual repair cost is recorded.
5. Manager marks maintenance as completed.
6. Machine availability is recalculated.
7. Machine becomes eligible for scheduling again when no other blocking condition exists.

## 12.6 Business Rules

- Machines under active blocking maintenance cannot be allocated.
- Maintenance history must be preserved.
- Actual cost must be non-negative.
- Maintenance completion must be recorded before availability is restored.
- Maintenance periods must be checked against existing jobs.

## 12.7 Acceptance Criteria

- Managers can create and update maintenance records.
- Maintenance history is visible per machine.
- Unavailable machines cannot be allocated.
- Completed maintenance updates machine availability correctly.

---

# 13. Fuel Management Module

**Priority:** Advanced  
**Owner:** Developer B – Phase 4

## 13.1 Objective

Track fuel consumption and expenditure for agricultural machinery.

## 13.2 Features

- Record fuel purchases.
- Record fuel quantity.
- Record fuel price per litre.
- Associate fuel entries with machinery.
- Associate fuel entries with jobs where applicable.
- Track fuel expenditure.
- View fuel history.
- Calculate fuel consumption metrics.

## 13.3 Fuel Information

- Machinery ID.
- Optional job ID.
- Fuel quantity in litres.
- Price per litre.
- Total cost.
- Date.
- Recorded by.
- Meter reading.
- Remarks.

## 13.4 Calculation

`Fuel Cost = Fuel Quantity × Price Per Litre`

Example:

- Fuel quantity: 20 litres.
- Price per litre: ₹95.

`Fuel Cost = 20 × 95 = ₹1,900`

## 13.5 Business Rules

- Fuel quantity must be positive.
- Price per litre must be non-negative.
- Fuel records must belong to valid machinery.
- Fuel expenditure must not be counted as farmer revenue.
- Fuel records must be auditable.

## 13.6 Acceptance Criteria

- Managers can record fuel entries.
- Fuel cost is calculated correctly.
- Fuel history can be filtered by machine and date.
- Fuel metrics can be used in analytics.

---

# 14. Operator Payroll Module

**Priority:** Advanced  
**Owner:** Developer B – Phase 5

## 14.1 Objective

Calculate operator wages using verified working hours.

## 14.2 Features

- Maintain operator wage configuration.
- Calculate working hours from verified jobs.
- Calculate wages.
- Generate payroll records.
- Review payroll.
- Mark payroll as paid.
- View operator payment history.

## 14.3 Operator Information

- Operator ID.
- Hourly wage.
- Employment status.
- Joining date.
- Contact information.

## 14.4 Payroll Information

- Operator ID.
- Payroll period.
- Total verified hours.
- Hourly wage snapshot.
- Gross wages.
- Adjustments.
- Final payable amount.
- Payment status.
- Paid date.

## 14.5 Payroll Calculation

`Working Hours = Verified Job End Time - Verified Job Start Time`

`Base Wages = Verified Working Hours × Hourly Wage`

Example:

- Verified working hours: 8.
- Hourly wage: ₹150.

`Base Wages = 8 × 150 = ₹1,200`

## 14.6 Business Rules

- Only verified job hours are eligible for payroll.
- Unverified and disputed jobs must not automatically contribute to payroll.
- Hourly wage must be stored as a snapshot in the payroll record.
- Payroll must not be generated twice for the same operator and period.
- Paid payroll records must not be silently modified.
- Adjustments must be recorded with reasons.

## 14.7 Acceptance Criteria

- Managers can configure operator wages.
- Verified job hours are calculated correctly.
- Payroll amounts are accurate.
- Payroll records can be reviewed and marked paid.
- Historical wage information is preserved.

---

# 15. Subsidy Management Module

**Priority:** Advanced  
**Owner:** Developer B – Phase 6

## 15.1 Objective

Track agricultural machinery subsidy applications and their financial progress.

The business may purchase eligible machinery such as combine harvesters and apply for government subsidies.

The module tracks the application process. It does not automatically determine government eligibility or approve subsidy claims.

## 15.2 Features

- Create subsidy applications.
- Record machinery details.
- Record scheme information.
- Record estimated subsidy amount.
- Upload supporting documents.
- Track application status.
- Record approval details.
- Record received subsidy amount.
- Track pending subsidy amounts.

## 15.3 Subsidy Information

- Application ID.
- Machinery ID, where applicable.
- Scheme name.
- Department.
- Application date.
- Purchase amount.
- Claimed subsidy amount.
- Approved subsidy amount.
- Received amount.
- Application reference.
- Supporting documents.
- Status.
- Remarks.

## 15.4 Subsidy Status

- DRAFT
- SUBMITTED
- UNDER_REVIEW
- APPROVED
- REJECTED
- PARTIALLY_RECEIVED
- RECEIVED

## 15.5 Example

Suppose:

- Machinery purchase price: ₹10,00,000.
- Illustrative subsidy percentage: 40%.

`Estimated Subsidy = ₹10,00,000 × 40%`

`Estimated Subsidy = ₹4,00,000`

This is only an illustrative calculation. Actual subsidy depends on scheme rules, eligibility, applicable limits and government approval.

## 15.6 Business Rules

- Pending subsidy claims must not be counted as received income.
- Approved and received amounts must be tracked separately.
- Supporting documents must be associated with the correct application.
- Every status change must be auditable.
- Subsidy percentages and limits must be configurable, not hardcoded as universal values.

## 15.7 Acceptance Criteria

- Managers can create and track subsidy applications.
- Documents can be associated with applications.
- Status changes are recorded.
- Approved and received amounts remain separate.
- Pending subsidy is excluded from received revenue analytics.

---

# 16. Analytics Dashboard Module

**Priority:** Critical MVP dashboard; advanced analytics later  
**Owner:** Developer B – Phase 7

## 16.1 Objective

Provide business owners with a centralized overview of agricultural rental operations.

## 16.2 Dashboard Metrics

### Operational Metrics

- Total farmers.
- Total machinery.
- Available machinery.
- Machinery under maintenance.
- Total bookings.
- Pending bookings.
- Approved bookings.
- Completed jobs.
- Disputed jobs.
- Machine utilization.

### Financial Metrics

- Total invoiced amount.
- Total collected payments.
- Outstanding farmer balances.
- Monthly revenue.
- Maintenance expenditure.
- Fuel expenditure.
- Operator payroll expenditure.
- Subsidy received.

## 16.3 Dashboard Sections

1. Overview metric cards.
2. Revenue trend chart.
3. Booking trend chart.
4. Machinery utilization chart.
5. Booking status distribution.
6. Recent bookings.
7. Recent completed jobs.
8. Outstanding farmer balances.
9. Machinery maintenance alerts.
10. Recent payment activity.

## 16.4 Date Filters

Support:

- Today.
- Last 7 days.
- Last 30 days.
- This month.
- Previous month.
- Custom date range.

## 16.5 Financial Definitions

Keep the following metrics separate:

**Invoiced Revenue:** Total value of issued invoices for the selected period, using a clearly defined invoice-date basis.

**Collected Revenue:** Total successful payments received during the selected period.

**Outstanding Balance:** Remaining amount due across relevant invoices.

**Operating Expenses:** Recorded fuel, maintenance and payroll expenses.

**Subsidy Received:** Subsidy amounts actually received, not merely applied for or approved.

Do not label invoiced revenue as cash received.

## 16.6 Business Rules

- Analytics must use actual database records.
- Do not use hardcoded dashboard numbers.
- Pending subsidy claims must not be treated as received income.
- Cancelled bookings must not count as completed jobs.
- Disputed jobs must be distinguishable from verified jobs.
- Dashboard filters must apply consistently across relevant metrics.

## 16.7 Acceptance Criteria

- Owner can view the business overview.
- Metrics are calculated from database records.
- Date filters work correctly.
- Charts display meaningful data.
- Financial metrics use consistent definitions.
- Empty states are handled gracefully.

---

# 17. Role-Based Dashboard Responsibilities

Every role should see information relevant to its responsibilities.

| Role | Dashboard Content |
|---|---|
| Owner | Revenue, expenses, outstanding balances, utilization, business performance |
| Manager | Bookings, allocation, machinery, jobs, farmers, maintenance |
| Operator | Assigned jobs, schedules, job execution, completed work |
| Farmer | Fields, booking requests, booking status, invoices, payments |
| Mechanic | Assigned maintenance tasks and repair history, if enabled |

## 17.1 Navigation Rules

- Owner receives access to business-level analytics and management features.
- Manager receives operational management features.
- Operator receives job execution features.
- Farmer receives self-service features and only their own records.
- Mechanic receives maintenance-related access if the role is implemented.

Do not expose navigation items that the current role is not authorized to use.

---

# 18. Cross-Module Workflows

The following workflows connect the individual modules.

## 18.1 Complete Farmer-to-Payment Workflow

Farmer Registration  
→ Field Registration  
→ Machinery Booking  
→ Manager Approval  
→ Scheduling and Allocation  
→ Job Creation  
→ Operator Starts Job  
→ Operator Completes Job  
→ Job Evidence Submission  
→ Farmer/Manager Verification  
→ Invoice Generation  
→ Payment Recording  
→ Outstanding Balance Update

## 18.2 Machinery Maintenance Workflow

Machinery Registration  
→ Maintenance Scheduling  
→ Machinery Unavailable  
→ Repair or Service  
→ Maintenance Completion  
→ Availability Recalculation  
→ Machinery Available for Booking

## 18.3 Operator Payroll Workflow

Operator Assignment  
→ Job Execution  
→ Job Verification  
→ Verified Working Hours  
→ Wage Calculation  
→ Payroll Generation  
→ Manager Review  
→ Payroll Payment

## 18.4 Subsidy Workflow

Machinery Purchase  
→ Subsidy Application Creation  
→ Document Submission  
→ Application Review  
→ Approval or Rejection  
→ Subsidy Received  
→ Owner Analytics Update

---

# 19. Important Shared Business Rules

These rules apply across multiple modules and must be consistently enforced.

## 19.1 Booking, Job and Invoice Separation

These are three distinct business entities.

- Booking = What the farmer requested.
- Job = What the business actually performed.
- Invoice = What the business charges.

Never merge these entities into one record.

## 19.2 Area Integrity

Maintain three separate values:

- Registered field area.
- Requested service area.
- Actual completed area.

Never overwrite registered field area with actual completed acreage.

## 19.3 Scheduling Integrity

Always check:

- Machine overlap.
- Operator overlap.
- Operator shifts.
- Maintenance availability.
- Travel time.
- Buffer time.

Use database transactions or equivalent concurrency-safe validation when confirming allocations.

## 19.4 Financial Integrity

- Calculate financial totals on the backend.
- Preserve invoice snapshots.
- Preserve payment history.
- Prevent duplicate invoice generation.
- Distinguish invoiced and collected amounts.
- Do not count pending subsidy as received income.

## 19.5 Auditability

Important changes must be traceable:

- Booking approval or rejection.
- Machinery allocation.
- Job completion and verification.
- Invoice generation.
- Payment recording and correction.
- Maintenance status changes.
- Payroll generation and payment.
- Subsidy application status changes.

---

# 20. Module Ownership and Development Phases

The implementation is split between Developer A and Developer B.

All developers must first wait for the foundation to be completed and approved on `main`.

## 20.1 Developer A – Operations and Service Delivery

| Phase | Module | Scope |
|---|---|---|
| A1 | Farmer Management | Farmer profiles and CRUD |
| A2 | Field Management | Field records, units and area validation |
| A3 | Machinery Management | Machinery inventory and categories |
| A4 | Booking Management | Booking creation and approval |
| A5 | Scheduling & Allocation | Availability, conflict detection and allocation |
| A6 | Job Creation and Assignment | Create jobs and assign operators |
| A7 | Job Execution and Verification | Meter readings, acreage, evidence and verification |
| A8 | Integration and Testing | Complete operations workflow and integration |

## 20.2 Developer B – Finance and Business Management

| Phase | Module | Scope |
|---|---|---|
| B1 | Invoice Management | Invoice generation and calculation |
| B2 | Payment Management | Payments, receipts and outstanding balances |
| B3 | Maintenance Management | Service and repair tracking |
| B4 | Fuel Management | Fuel records and expenditure |
| B5 | Operator Payroll | Verified hours and wage calculation |
| B6 | Subsidy Management | Application and receipt tracking |
| B7 | Analytics Dashboard | Operational and financial metrics |
| B8 | Integration and Testing | Finance workflow and integration testing |

## 20.3 Shared Module Dependencies

Some modules depend on data created by the other developer.

Developer B must use the agreed shared schema and API contracts rather than waiting for Developer A's entire implementation.

Examples:

- Invoice Management depends on verified Job records.
- Payment Management depends on Invoice records.
- Maintenance Management depends on Machinery records.
- Fuel Management depends on Machinery and optionally Job records.
- Payroll depends on Operator and verified Job records.
- Analytics depends on records from multiple modules.

Use agreed fixture data, seed records and mock integration boundaries where needed.

Do not independently redefine shared models.

---

# 21. Phase Completion and Approval Rules

Every phase must be completed independently and verified before the next phase begins.

After finishing a phase, the AI coding agent must:

1. Stop implementation.
2. Summarize all files created or modified.
3. Explain the features completed.
4. List database changes and migrations.
5. List API endpoints added or modified.
6. Report tests executed and their results.
7. Report build status.
8. Report Git commits created.
9. Mention known issues or incomplete work.
10. Ask the user for explicit permission to proceed to the next phase.

**Mandatory rule:** Never automatically start the next phase.

Only continue when the user explicitly approves it.

---

# 22. Definition of Done

A module is considered complete only when:

- Backend routes are implemented.
- Controllers and services follow the agreed architecture.
- Validation is implemented.
- Prisma models and migrations are correct.
- RBAC and authorization are enforced.
- Frontend pages are implemented.
- Loading states are handled.
- Error states are handled.
- Empty states are handled.
- Forms have validation.
- API integration works.
- Relevant test cases pass.
- Existing functionality is not broken.
- The production build succeeds.
- The changes are committed to Git.

A visually completed page without working backend integration is not a completed module.

---

# 23. General Implementation Rules for AI Coding Agents

1. Read `README.md` and all relevant documentation before implementation.
2. Follow `01-PROJECT-FOUNDATION.md` for overall project decisions.
3. Follow `03-USER-ROLES-AND-PERMISSIONS.md` for authorization.
4. Follow `04-SYSTEM-ARCHITECTURE.md` for architecture and folder structure.
5. Follow `05-DATABASE-AND-API-DESIGN.md` for database and API contracts.
6. Follow `06-UI-UX-DESIGN-SYSTEM.md` for visual design.
7. Follow this document for module behavior and business rules.
8. Use React, Express, Prisma and PostgreSQL.
9. Use centralized plain CSS. Do not introduce Tailwind.
10. Use reusable components and shared utilities.
11. Avoid duplicated business logic.
12. Keep calculations and validation on the backend where appropriate.
13. Never hardcode dashboard metrics.
14. Never use mock data as a replacement for actual API integration in completed features.
15. Do not introduce microservices.
16. Do not modify another developer's owned modules without coordination.
17. Do not change shared database contracts without communicating the impact.
18. Write meaningful tests for business-critical workflows.
19. Create meaningful Git commits.
20. Stop after every phase and wait for explicit user approval.

---

# 24. Final Project Success Criteria

The core system should demonstrate the complete agricultural machinery rental lifecycle:

- A farmer can be registered.
- The farmer's fields can be recorded.
- Agricultural machinery can be registered.
- A farmer can request machinery.
- A manager can approve the booking.
- The system can suggest a conflict-free allocation.
- A manager can assign machinery and an operator.
- An operator can execute the job.
- Actual completed acreage and meter readings can be recorded.
- Work can be verified.
- An invoice can be generated.
- Full or partial payments can be recorded.
- Outstanding balances can be tracked.
- Owners can view meaningful operational and financial analytics.

Advanced modules should extend this workflow with maintenance, fuel management, operator payroll and subsidy tracking.

**The most important objective is to build a working end-to-end agricultural rental management system, not merely a collection of disconnected CRUD screens.**