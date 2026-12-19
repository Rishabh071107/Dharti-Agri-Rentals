# Developer B — Integration & Handoff Guide

**Branch:** `developer-B`  
**Modules Implemented:** Invoices (B1), Payments (B2), Maintenance (B3), Fuel (B4), Operator Payroll (B5), Subsidies (B6), Analytics (B7).

---

## 1. Owned Database Models (`server/prisma/schema.prisma`)

Developer B added only its owned models and shared `AuditLog` without modifying Developer A's models or altering shared `User` / `OperatorProfile` fields:

- `Invoice`, `InvoiceItem`, `InvoiceStatus`
- `Payment`, `PaymentMethod`
- `MaintenanceRecord`, `MaintenanceStatus`
- `FuelRecord`
- `PayrollRecord`, `PayrollItem`, `PayrollStatus`
- `SubsidyApplication`, `SubsidyStatus`
- `AuditLog`

All financial calculations use `Decimal(12, 2)` / `Decimal(10, 2)` and PostgreSQL transactions (`prisma.$transaction`) with row/advisory locks where concurrency matters.

---

## 2. Contract-Compatible Developer A Integration Points

Because `developer-A` and `developer-B` were developed in parallel, Developer B's services automatically detect and query Developer A's Prisma models as soon as they are merged into `main`:

1. **Invoicing (`server/src/modules/invoices/jobIntegration.service.js`):**
   - When `prisma.job` and `prisma.farmerProfile` exist in `schema.prisma`, `POST /api/v1/invoices/generate/:jobId` queries `Job` (`status === 'VERIFIED'`), `FarmerProfile`, and `Machinery` directly from PostgreSQL.
   - `GET /api/v1/invoices/farmers` and `GET /api/v1/invoices/machinery` automatically switch to `prisma.farmerProfile` and `prisma.machinery` once merged.

2. **Maintenance & Scheduling Availability (`server/src/modules/maintenance/machineryIntegration.service.js`):**
   - Automatically updates `Machinery.status` (`MAINTENANCE` ↔ `AVAILABLE`) when `prisma.machinery` exists.
   - Exposes `GET /api/v1/maintenance/machinery/:machineryId/availability` (`isUnderMaintenance`, `isAllocatable`) for Developer A's Scheduling module.

3. **Operator Payroll (`server/src/modules/payroll/payroll.service.js`):**
   - When `prisma.job` exists, `POST /api/v1/payroll/calculate` queries `VERIFIED` jobs in `[periodStart, periodEnd]` directly and calculates hours from `actualStart` / `actualEnd`.

4. **Business Analytics (`server/src/modules/analytics/analytics.service.js`):**
   - Automatically queries `prisma.job` and `prisma.booking` for `completedJobs`, `pendingJobs`, `totalBookings`, `jobStatusBreakdown`, and `bookingTrends` once merged.

---

## 3. Post-Merge Foreign Key Linking Checklist (Stage 3)

After merging `developer-A` and `developer-B` into `main`:
1. Add optional `@relation` links on `Invoice` (`jobId -> Job.id`, `farmerId -> FarmerProfile.id`, `machineryId -> Machinery.id`), `MaintenanceRecord.machineryId -> Machinery.id`, `FuelRecord.machineryId -> Machinery.id`, `FuelRecord.jobId -> Job.id`, `PayrollItem.jobId -> Job.id`, and `SubsidyApplication.machineryId -> Machinery.id`.
2. Run `npx prisma validate`, `npx prisma migrate dev --name link_a_b_relations`, and `npx prisma generate`.
3. Re-run `npm test` in `server/` and `npm run build` in `client/`.
