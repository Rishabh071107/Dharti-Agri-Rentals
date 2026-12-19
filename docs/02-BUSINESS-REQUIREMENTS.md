# 02 — Business Requirements
## Dharti Agri Rentals

## 1. Document Purpose

This document defines the business problems, operational requirements, workflows, constraints, and expected outcomes of Dharti Agri Rentals.

It serves as the functional reference for frontend developers, backend developers, database designers, testers, and AI coding agents.

The objective is to digitize agricultural machinery rental operations and provide a centralized platform for managing farmers, machinery, bookings, scheduling, field operations, payments, and business activities.

---

## 2. Business Overview

Dharti Agri Rentals is a business that rents agricultural machinery and equipment to farmers across different villages and agricultural regions.

The business manages multiple categories of agricultural equipment, including:

- Tractors
- Rotavators
- Seed Drills
- Combine Harvesters
- Straw Reapers
- Battery Sprayers
- Water Pumps
- Other agricultural implements

Farmers request machinery for agricultural activities. The business allocates suitable machinery and operators, schedules the work, records completed operations, and collects payments.

The platform must support the complete rental lifecycle from farmer registration to job completion and payment settlement.

---

## 3. Existing Business Problems

The current manual operational process creates several challenges.

### 3.1 Manual Booking Management

- Farmers request machinery through phone calls or WhatsApp.
- Booking details are maintained in physical registers.
- Managers must manually check machine availability.
- Multiple bookings may accidentally be assigned to the same machine.
- Previous booking information is difficult to retrieve.

### 3.2 Machinery Allocation Problems

- Machinery availability is not always visible.
- Operators may be assigned to overlapping jobs.
- Managers must coordinate machinery and operators manually.
- Travel time between villages may not be considered.

### 3.3 Field Measurement Records

- Field measurements are recorded in physical notebooks.
- Registered field acreage and actual completed acreage may differ.
- Meter readings and working hours are difficult to verify.
- Previous job records may be difficult to retrieve.

### 3.4 Operator Management

- Operator assignments are maintained manually.
- Working hours may not be recorded accurately.
- Wage calculations require manual effort.
- Verifying completed work and operator hours can be difficult.

### 3.5 Payment Management

- Farmer payments and outstanding balances are tracked manually.
- Partially paid invoices are difficult to monitor.
- Payment history may be scattered across records.
- Management lacks a consolidated financial overview.

### 3.6 Maintenance Management

- Machinery maintenance schedules may be maintained manually.
- Unexpected breakdowns affect booking schedules.
- Fuel and spare-parts expenses may not be centrally recorded.
- Maintenance history is difficult to analyze.

### 3.7 Business Visibility

- Owners lack real-time operational visibility.
- Machinery utilization is difficult to calculate.
- Revenue and outstanding payments require manual consolidation.
- Pending subsidy applications are difficult to track.

---

## 4. Proposed Solution

Dharti Agri Rentals will provide a centralized web-based platform to digitize agricultural machinery rental operations.

The system will allow authorized users to:

1. Register farmers and maintain their profiles.
2. Register agricultural machinery and equipment.
3. Maintain farmer field information.
4. Receive and manage machinery booking requests.
5. Check machine and operator availability.
6. Allocate suitable machinery and operators.
7. Prevent conflicting resource allocations.
8. Record job execution details and field measurements.
9. Verify completed work.
10. Generate invoices and record payments.
11. Calculate operator wages from verified working hours.
12. Monitor maintenance activities.
13. Track subsidy applications.
14. View business analytics and operational reports.

---

## 5. Business Objectives

The platform must achieve the following objectives.

### Objective 1 — Centralized Records

Maintain a centralized digital record of farmers, fields, machinery, bookings, jobs, invoices, and payments.

### Objective 2 — Accurate Scheduling

Reduce double bookings by validating machine and operator availability before confirming assignments.

### Objective 3 — Reliable Field Records

Replace paper-based field measurement records with structured digital records.

### Objective 4 — Operational Transparency

Provide visibility into booking status, job progress, machinery utilization, and operator assignments.

### Objective 5 — Financial Accuracy

Improve invoice generation, payment tracking, outstanding balance monitoring, and operator wage calculations.

### Objective 6 — Machinery Maintenance

Maintain service history and track upcoming maintenance requirements.

### Objective 7 — Business Intelligence

Provide owners with meaningful operational and financial analytics.

---

## 6. User Roles and Responsibilities

The system will support the following roles.

### 6.1 Owner

The Owner is responsible for overall business management.

Responsibilities:

- View business dashboard.
- Monitor revenue and expenses.
- View machinery utilization.
- Monitor bookings and completed jobs.
- Review farmer payment balances.
- View operator payroll information.
- Monitor maintenance.
- Track subsidy applications.
- Manage business configuration.
- View reports.

### 6.2 Manager

The Manager handles daily operations.

Responsibilities:

- Register and manage farmers.
- Register and update machinery.
- Review booking requests.
- Approve or reject requests.
- Allocate machines and operators.
- Manage scheduling.
- Monitor job progress.
- Manage invoices.
- Record payments.
- Coordinate maintenance activities.

### 6.3 Operator

The Operator performs assigned agricultural jobs.

Responsibilities:

- View assigned jobs.
- View farmer and field details.
- View assigned machinery.
- Start assigned jobs.
- Record starting meter readings.
- Record ending meter readings.
- Enter actual completed acreage.
- Record working hours.
- Submit job completion details.
- Upload supporting photographs where implemented.

### 6.4 Farmer

The Farmer requests machinery and tracks services.

Responsibilities:

- Maintain personal profile.
- Register agricultural fields.
- Submit machinery booking requests.
- View booking status.
- View assigned machinery and job information where permitted.
- Confirm completed work or raise a dispute.
- View invoices.
- Track payments and outstanding balances.

### 6.5 Mechanic

If implemented as a separate role, the Mechanic handles machinery maintenance.

Responsibilities:

- View assigned maintenance tasks.
- Update maintenance progress.
- Record maintenance work.
- Record replaced spare parts.
- Submit maintenance completion details.

---

## 7. Core Business Workflows

### 7.1 Farmer Registration

1. Manager registers a farmer or an authorized registration process creates the farmer account.
2. Farmer details are stored.
3. Contact information and village details are recorded.
4. Farmer can maintain permitted profile information.
5. Manager can view and update operational details.

Expected result: A centralized farmer record is available for future bookings.

### 7.2 Field Registration

1. Farmer or Manager creates a field record.
2. Field name or identifier is entered.
3. Village and location details are recorded.
4. Registered field acreage is entered.
5. Area measurement unit is selected.
6. Field record is associated with the farmer.

Expected result: The farmer's fields are available when creating booking requests.

Important: Registered field acreage represents the recorded field size. It must not be overwritten by actual acreage completed during a job.

### 7.3 Machinery Registration

1. Manager registers machinery.
2. Machine name and category are selected.
3. Registration or identification details are entered.
4. Capacity and operating details are recorded.
5. Rental rates are configured.
6. Initial availability status is assigned.

Expected result: Machinery becomes available for operational scheduling according to its status and availability.

### 7.4 Booking Request

1. Farmer selects a registered field.
2. Farmer selects the required machinery category.
3. Farmer enters the requested date and time.
4. Farmer enters requested acreage or service requirements.
5. Booking request is submitted.
6. Manager receives the request.
7. Manager reviews the request.

Expected result: A booking record is created with a pending or requested status.

### 7.5 Booking Approval and Resource Allocation

1. Manager reviews the booking.
2. Suitable machinery is identified.
3. An available operator is selected.
4. Scheduling conflicts are checked.
5. Travel time and operational buffers are considered where supported.
6. Manager approves and assigns the resources.
7. Booking status is updated.

Expected result: An approved booking has a valid machine and operator assignment.

### 7.6 Job Execution

1. Operator views assigned jobs.
2. Operator opens the job details.
3. Operator starts the job.
4. Starting meter reading is recorded where applicable.
5. Work is performed.
6. Ending meter reading is recorded.
7. Actual completed acreage is entered.
8. Working hours are recorded.
9. Supporting photographs may be submitted.
10. Operator marks the job as completed.

Expected result: The system stores actual job execution information separately from the original booking request.

### 7.7 Job Verification

1. Completed job is submitted for verification.
2. Farmer reviews the completion details where confirmation is required.
3. Farmer confirms the job or raises a dispute.
4. Manager reviews disputed or exceptional cases.
5. Job verification status is updated.

Expected result: The system has a traceable record of completed and verified work.

### 7.8 Invoice Generation

1. Verified job details are used to calculate charges.
2. Applicable rental rate is selected.
3. Total amount is calculated.
4. Invoice is generated.
5. Farmer can view invoice details.

Expected result: Each invoice is linked to the relevant farmer and job.

### 7.9 Payment Collection

1. Payment is received from the farmer.
2. Manager records payment details.
3. Payment is associated with the invoice.
4. Paid amount is updated.
5. Outstanding balance is recalculated.
6. Payment status is updated.

Expected result: The system maintains a traceable payment history.

### 7.10 Operator Payroll

1. Completed job hours are verified.
2. Operator wage configuration is retrieved.
3. Payable amount is calculated.
4. Payroll record is generated.
5. Payment status is updated when wages are paid.

Expected result: Operator wages are based on verified working hours.

### 7.11 Maintenance Management

1. Maintenance requirement is identified.
2. Maintenance record is created.
3. Machine is marked unavailable when necessary.
4. Maintenance work is assigned.
5. Maintenance progress is recorded.
6. Maintenance cost and replaced parts are recorded where implemented.
7. Maintenance is marked completed.
8. Machine availability is updated after clearance.

Expected result: Machinery maintenance history is available for future reference.

### 7.12 Subsidy Application Tracking

1. Owner or authorized Manager creates a subsidy application record.
2. Machinery details are entered.
3. Scheme information is recorded.
4. Application date and claimed amount are recorded.
5. Application status is updated as progress occurs.
6. Approved and received amounts are recorded separately.

Expected result: Management can monitor subsidy applications without treating pending claims as received revenue.

---

## 8. Important Business Rules

### 8.1 Booking, Job, and Invoice Separation

These are separate business entities.

- **Booking:** What the farmer requested.
- **Job:** What the business actually performed.
- **Invoice:** What the business charges for the completed service.

Do not combine these concepts into a single record.

### 8.2 Registered Area vs Actual Completed Area

Maintain separate values for:

- Registered field acreage.
- Requested acreage.
- Actual completed acreage.

Actual completed acreage must not automatically overwrite registered field acreage.

### 8.3 Scheduling Conflict Prevention

A resource must not be assigned to overlapping jobs.

For a new time interval and an existing interval, an overlap exists when:

`existingStart < newEnd AND existingEnd > newStart`

Validate:

- Machine availability.
- Operator availability.
- Existing reservations.
- Operator working schedule.
- Travel time.
- Operational buffer.
- Maintenance availability.

### 8.4 Historical Rental Rates

When rental rates change, previously generated invoices must retain the rate used at the time of billing.

Do not recalculate historical invoices using the latest machinery rate.

### 8.5 Payment Integrity

- Maintain individual payment records.
- Support partial payments if implemented.
- Calculate outstanding balances accurately.
- Do not mark an invoice paid until the recorded payments settle the amount due.
- Avoid duplicate payment records.

### 8.6 Operator Wage Calculation

Basic calculation:

`Operator Pay = Verified Working Hours × Configured Hourly Wage`

Use verified working hours and the applicable wage configuration.

### 8.7 Subsidy Tracking

Subsidy values are subject to scheme eligibility and approval.

Illustrative example:

- Machinery cost: ₹10,00,000.
- Assumed subsidy percentage: 40%.
- Illustrative expected subsidy: ₹4,00,000.

This is only an example, not a guaranteed government benefit.

Maintain separate fields for:

- Claimed amount.
- Approved amount.
- Received amount.
- Application status.

Pending claims must not be counted as received income.

### 8.8 Regional Area Units

Agricultural area units can vary by region.

The system must store the selected unit and use configured conversions where necessary.

Do not assume a universal conversion for units such as bigha.

---

## 9. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | Farmer registration and management | High |
| FR-02 | Farmer field registration | High |
| FR-03 | Machinery registration and management | High |
| FR-04 | Machinery booking requests | High |
| FR-05 | Booking approval and rejection | High |
| FR-06 | Machine and operator allocation | High |
| FR-07 | Scheduling conflict validation | High |
| FR-08 | Operator job execution | High |
| FR-09 | Field measurement recording | High |
| FR-10 | Job completion and verification | High |
| FR-11 | Invoice generation | High |
| FR-12 | Payment tracking | High |
| FR-13 | Owner dashboard and analytics | High |
| FR-14 | Operator payroll | Medium |
| FR-15 | Machinery maintenance tracking | Medium |
| FR-16 | Fuel and spare-parts tracking | Medium |
| FR-17 | Subsidy application tracking | Medium |
| FR-18 | English and Hindi interface | Medium |
| FR-19 | Notifications and reminders | Medium |
| FR-20 | Reports and exports | Medium |

Priorities can be adjusted according to hackathon time and integration feasibility.

---

## 10. Non-Functional Requirements

### 10.1 Security

- Authenticate users securely.
- Protect restricted routes.
- Enforce role-based permissions.
- Hash passwords securely.
- Validate incoming data.
- Avoid exposing sensitive information.
- Protect authentication tokens according to the existing security design.

### 10.2 Performance

- Avoid unnecessary API requests.
- Use pagination for large records.
- Optimize dashboard queries.
- Keep page navigation responsive.
- Avoid unnecessary frontend re-renders.

### 10.3 Reliability

- Validate important business operations on the backend.
- Maintain consistent database relationships.
- Prevent duplicate bookings and conflicting assignments.
- Preserve payment and invoice integrity.
- Handle API failures gracefully.

### 10.4 Usability

- Use consistent navigation.
- Keep forms understandable.
- Display meaningful validation messages.
- Provide clear loading and empty states.
- Optimize operator workflows for mobile devices.

### 10.5 Maintainability

- Use modular frontend and backend architecture.
- Keep reusable components centralized.
- Validate API inputs.
- Maintain consistent naming conventions.
- Avoid unnecessary duplication.

---

## 11. MVP Scope

The MVP must demonstrate the complete core rental workflow.

### Must Have

1. Authentication and role-based access.
2. Farmer management.
3. Field management.
4. Machinery management.
5. Booking requests.
6. Booking approval.
7. Machine and operator assignment.
8. Scheduling conflict prevention.
9. Job execution and measurement recording.
10. Job verification.
11. Invoice generation.
12. Payment tracking.
13. Owner dashboard.

### Should Have

1. Operator payroll.
2. Maintenance management.
3. Machinery utilization reports.
4. Bilingual interface.
5. Notifications.

### Advanced Features

1. Fuel tracking.
2. Spare-parts management.
3. Subsidy application tracking.
4. Advanced scheduling recommendations.
5. Detailed financial analytics.
6. Exportable operational reports.

The team must prioritize a complete working core workflow over incomplete advanced modules.

---

## 12. Expected Business Outcomes

After implementation, Dharti Agri Rentals should provide:

- Centralized farmer and machinery records.
- Reduced manual booking effort.
- Fewer scheduling conflicts.
- Better visibility into machinery availability.
- Digital field measurement records.
- More transparent operator assignments.
- Accurate job and invoice records.
- Improved payment tracking.
- Better maintenance visibility.
- Consolidated business analytics.

---

## 13. Hackathon Demonstration Success Criteria

The project should demonstrate the following end-to-end scenario:

1. Manager registers a farmer.
2. Farmer has a registered agricultural field.
3. Manager registers an agricultural machine.
4. Farmer submits a machinery booking request.
5. Manager reviews and approves the request.
6. Manager assigns an available machine and operator.
7. The system validates scheduling conflicts.
8. Operator starts and completes the job.
9. Operator records meter readings and actual completed acreage.
10. Job is verified.
11. Invoice is generated.
12. Payment is recorded.
13. Owner dashboard reflects the updated business information.

The demonstration should prove that the system is operationally meaningful, not merely a collection of disconnected CRUD pages.

---

## 14. Document Dependencies

This document must be read alongside:

- `01-PROJECT-FOUNDATION.md`
- `03-USER-ROLES-AND-PERMISSIONS.md`
- `04-SYSTEM-ARCHITECTURE.md`
- `05-DATABASE-AND-API-DESIGN.md`
- `06-UI-UX-DESIGN-SYSTEM.md`
- `07-CORE-MODULES.md`
- `08-ADVANCED-FEATURES.md`
- `09-DEVELOPMENT-AND-TEAM-ALLOCATION.md`
- `10-TESTING-INTEGRATION-AND-DEMO.md`

**End of Business Requirements Document**