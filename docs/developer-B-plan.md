# Dharti Agri Rentals — Developer B Implementation Plan

## 1. Developer ownership

**Branch:** `developer-B`  
**Total phases:** 8  
**Primary responsibility:** Financial management, maintenance, workforce records and business intelligence

Developer B implements the supporting business workflows that operate using the shared foundation and Developer A's operational data.

Work begins only after `foundations.md` is completed, approved and merged into `main`.

Developer B must work on the `developer-B` branch and must not directly modify or commit to `main`.

### Owned modules

```text
server/src/modules/
  invoices/
  payments/
  maintenance/
  fuel/
  payroll/
  subsidies/
  analytics/

client/src/
  pages/invoices/
  pages/payments/
  pages/maintenance/
  pages/fuel/
  pages/payroll/
  pages/subsidies/
  pages/analytics/
```

The exact folder names may follow the foundation conventions, but module ownership must remain clear.

---

## 2. Mandatory phase execution protocol

The AI coding agent must implement exactly one phase at a time.

After completing a phase:

1. Stop implementation.
2. Summarize the completed functionality.
3. List all files created and modified.
4. Report database and API changes.
5. Run and report relevant tests.
6. Report build status.
7. Show the Git commits created.
8. List known issues and pending work.
9. Wait for explicit user approval.

The agent must not begin the next phase automatically.

Only an explicit instruction such as "Approved, proceed to Phase 2" authorizes the next phase.

Do not skip phases or silently combine them.

---

## 3. Eight development phases

### Phase B1 — Invoice management

**Objective:** Implement invoice generation using verified job information.

Backend:

- Generate invoice from verified job.
- Retrieve invoice details.
- List invoices.
- Calculate rental charges.
- Apply the correct historical rate.
- Calculate additional charges where applicable.
- Calculate discounts where permitted.
- Calculate totals.
- Track invoice status.
- Generate invoice number.
- Preserve invoice history.

Frontend:

- Invoice listing.
- Invoice details.
- Invoice generation view.
- Invoice breakdown.
- Invoice status indicators.
- Printable invoice layout.

Rules:

- Invoice generation must use verified job information.
- Booking, Job and Invoice remain separate entities.
- Invoice rates must be preserved as historical snapshots.
- Changing a machinery rate must not alter previously generated invoices.
- Prevent duplicate invoices for the same billable job unless an explicit adjustment process is implemented.

Acceptance criteria:

- Verified job can generate an invoice.
- Invoice calculations are correct.
- Historical rates are preserved.
- Duplicate generation is prevented.
- Invoice records are accessible only to authorized users.

### Phase B2 — Payment and farmer dues

**Objective:** Implement payment recording and outstanding balance tracking.

Backend:

- Record payment.
- Retrieve payment history.
- Support partial payments.
- Calculate outstanding balance.
- Track payment methods.
- Track payment date and reference.
- Support payment status.
- Calculate farmer-level outstanding dues.
- Maintain transaction history.

Frontend:

- Payment recording form.
- Invoice payment screen.
- Payment history.
- Outstanding dues dashboard.
- Farmer account balance.
- Payment status indicators.

Rules:

- Payment must be associated with the correct invoice.
- Partial payments must be supported.
- Outstanding balance must be calculated from invoice amount minus valid recorded payments.
- Do not treat pending payments as received income.
- Payment records must not be silently deleted or overwritten.
- Any correction must preserve an audit trail.

Acceptance criteria:

- Full and partial payments work.
- Outstanding balances are accurate.
- Payment history is visible.
- Payment access is restricted by role.

### Phase B3 — Maintenance management

**Objective:** Track machinery maintenance and service availability.

Backend:

- Create maintenance record.
- Update maintenance record.
- Retrieve maintenance history.
- Track maintenance type.
- Track service date.
- Track next service date.
- Track service cost.
- Track machine downtime.
- Mark machinery unavailable during maintenance.
- Restore machinery availability after authorized completion.

Frontend:

- Maintenance dashboard.
- Maintenance record creation.
- Maintenance history.
- Upcoming service reminders.
- Machine availability indicators.

Rules:

- Machinery undergoing maintenance must not be allocated to a conflicting job.
- Maintenance history must be preserved.
- Maintenance costs must be recorded accurately.
- Only authorized users may change maintenance status.

Acceptance criteria:

- Maintenance records work.
- Machinery availability reflects maintenance.
- Scheduling can consume maintenance availability.
- Maintenance history is accessible.

### Phase B4 — Fuel and operational expense tracking

**Objective:** Track diesel and machinery operating expenses.

Backend:

- Record fuel purchase.
- Record fuel quantity.
- Record fuel cost.
- Associate fuel entries with machinery.
- Record date and supplier where applicable.
- Track other operational expenses.
- Retrieve machinery-wise expense history.
- Calculate fuel expenditure summaries.

Frontend:

- Fuel entry form.
- Fuel history.
- Machinery expense details.
- Expense summary cards.
- Date and machinery filters.

Rules:

- Fuel entries must reference valid machinery.
- Quantity and cost must be validated.
- Historical records must be preserved.
- Do not assume that every machine uses the same fuel consumption rate.

Acceptance criteria:

- Fuel records can be created and retrieved.
- Machinery-wise expense reports work.
- Invalid entries are rejected.

### Phase B5 — Operator payroll and wage calculation

**Objective:** Calculate operator wages using verified job execution records.

Backend:

- Configure operator hourly wage.
- Retrieve verified working hours.
- Calculate wages.
- Generate payroll records.
- Track payroll periods.
- Track paid and pending payroll.
- Preserve payroll history.
- Support authorized adjustments with reasons.

Frontend:

- Operator wage configuration.
- Payroll dashboard.
- Operator-wise earnings.
- Payroll period view.
- Payment status.
- Payroll details.

Core calculation:

```text
Operator Wages = Verified Working Hours × Configured Hourly Wage
```

Rules:

- Only verified working hours may be used.
- Do not calculate wages from merely scheduled hours.
- Unverified or disputed jobs must not be treated as completed payroll work.
- Payroll adjustments must be auditable.
- Historical wage values must be preserved for previously calculated payroll.

Acceptance criteria:

- Verified working hours are retrieved correctly.
- Wage calculations are correct.
- Payroll periods are traceable.
- Payroll status is recorded.
- Unauthorized users cannot modify payroll.

### Phase B6 — Agricultural subsidy tracking

**Objective:** Track machinery subsidy applications and approvals.

Backend:

- Create subsidy application.
- Associate application with machinery purchase where applicable.
- Store scheme name.
- Store application date.
- Store eligible machinery cost.
- Store expected subsidy percentage.
- Calculate estimated subsidy amount.
- Track application status.
- Record approval and received amount.
- Record supporting documents where supported.

Frontend:

- Subsidy dashboard.
- Application creation.
- Application details.
- Status tracking.
- Estimated subsidy calculation.
- Document references.
- Approval and receipt history.

Suggested statuses:

```text
DRAFT
SUBMITTED
UNDER_REVIEW
APPROVED
REJECTED
RECEIVED
```

Illustrative calculation:

```text
Eligible Machinery Cost = ₹10,00,000
Illustrative Subsidy Rate = 40%
Estimated Subsidy = ₹4,00,000
```

Rules:

- Subsidy percentages are illustrative until eligibility is verified.
- Actual subsidy depends on applicable scheme rules and approval.
- Pending subsidy applications must not be counted as received income.
- Estimated, approved and received subsidy amounts must be stored or represented separately.
- Supporting documents must be access-controlled.

Acceptance criteria:

- Subsidy applications can be tracked.
- Estimated subsidy is calculated correctly.
- Status transitions are recorded.
- Received subsidy is distinguished from pending claims.

### Phase B7 — Owner and Manager analytics dashboards

**Objective:** Provide business-level visibility using real application data.

Backend:

- Revenue summary.
- Outstanding dues summary.
- Booking statistics.
- Completed job statistics.
- Machinery utilization.
- Machinery maintenance summary.
- Fuel expense summary.
- Operator payroll summary.
- Subsidy application summary.
- Date-range filters.
- Relevant role-based data restrictions.

Frontend:

- Owner dashboard.
- Manager dashboard.
- Summary metric cards.
- Revenue and expense charts.
- Booking and job status charts.
- Machinery utilization visualization.
- Outstanding dues table.
- Recent activity.
- Date-range filtering.

Rules:

- Analytics must use actual database data.
- Do not hardcode demo numbers into production dashboard components.
- Pending subsidy claims must not be represented as received revenue.
- Revenue, payments, outstanding balances and expenses must be distinguished.
- Only OWNER and MANAGER may access their permitted dashboard information.

Acceptance criteria:

- Dashboard metrics match underlying records.
- Date filters work.
- Role restrictions work.
- Empty states are handled.
- Charts are responsive and understandable.

### Phase B8 — Finance integration and stabilization

**Objective:** Stabilize Developer B modules and prepare them for integration with Developer A.

Tasks:

- Verify verified-job-to-invoice flow.
- Verify invoice-to-payment flow.
- Verify partial payments and outstanding balances.
- Verify maintenance-to-machinery availability integration.
- Verify fuel and expense records.
- Verify verified-hours-to-payroll flow.
- Verify subsidy status and amount tracking.
- Verify analytics calculations.
- Test role restrictions.
- Test API validation.
- Test frontend error and loading states.
- Resolve module-level bugs.
- Verify responsive UI.
- Ensure all modules use shared authentication and RBAC.
- Prepare integration notes for Developer A and `main`.

Acceptance criteria:

- All Developer B modules work together.
- No duplicate shared infrastructure exists.
- Financial calculations are tested.
- Client and server builds pass.
- Integration documentation is updated.

---

## 4. Git commit policy — Developer B

The overall project must have at least 40 meaningful commits. The recommended target is at least three meaningful commits for each of the eight phases.

That gives Developer B a target of at least 24 meaningful commits.

Suggested commit pattern:

```text
feat(invoices): implement invoice generation API
feat(invoices): build invoice management interface
test(invoices): verify invoice calculations and rate snapshots

feat/payments): add payment recording and balance calculation
feat(payments): implement payment history UI
test(payments): verify partial payment calculations
```

Continue this pattern for all eight phases.

Rules:

- Commit after logically complete and tested changes.
- Do not create empty commits.
- Do not create meaningless commits just to reach the target.
- Do not commit secrets, environment files or generated sensitive data.
- Use descriptive commit messages.
- Push completed phase commits to `developer-B`.
- Never commit directly to `main`.

At the end of each phase, report the commit hashes.

---

## 5. Developer B integration contract

Developer B consumes shared data from Developer A and must not recreate Developer A's modules.

Important integration dependencies:

| Developer B module | Required data from |
|---|---|
| Invoices | Verified jobs, machinery rates |
| Payments | Invoices and farmer records |
| Maintenance | Machinery |
| Fuel | Machinery |
| Payroll | Verified operator job hours |
| Subsidies | Machinery and purchase records |
| Analytics | Bookings, jobs, invoices, payments, expenses and payroll |

Coordination rules:

- Use the shared Prisma schema.
- Coordinate changes to shared models.
- Do not modify Developer A's module implementation without agreement.
- Use agreed API contracts.
- Do not create duplicate Farmer, Machinery, Booking or Job models.
- Keep finance calculations in backend services, not only in frontend code.

---

## 6. Final completion requirements

Developer B is complete only when all eight phases are approved and the following are verified:

- Invoice management.
- Payment management.
- Outstanding dues.
- Maintenance management.
- Fuel and expense tracking.
- Operator payroll.
- Subsidy tracking.
- Owner and Manager analytics.
- Financial calculation tests.
- Role-based authorization.
- Build success.
- Meaningful Git history.
- Integration documentation.

**Final instruction:** Implement only the phase explicitly authorized by the user. Stop after every phase and wait for approval.