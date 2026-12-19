# Dharti Agri Rentals — Developer A Implementation Plan

## 1. Developer ownership

**Branch:** `developer-A`  
**Total phases:** 8  
**Primary responsibility:** Agricultural operations and field-service workflow

Developer A is responsible for implementing the operational side of Dharti Agri Rentals.

The work begins only after `foundations.md` has been completed, approved and merged into `main`.

Developer A must work on the `developer-A` branch and must not directly modify or commit to `main`.

### Owned modules

```text
server/src/modules/
  farmers/
  fields/
  machinery/
  bookings/
  scheduling/
  jobs/

client/src/
  pages/farmers/
  pages/fields/
  pages/machinery/
  pages/bookings/
  pages/scheduling/
  pages/jobs/
```

The exact folder names may be adjusted to match the foundation conventions, but module ownership must remain clear.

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

Only an explicit user instruction such as "Approved, proceed to Phase 2" permits further implementation.

Do not skip phases or silently combine them.

---

## 3. Eight development phases

### Phase A1 — Farmer management

**Objective:** Build the farmer management module.

Backend:

- Farmer listing.
- Farmer profile creation.
- Farmer profile updates.
- Farmer details retrieval.
- Farmer status management.
- Search and filtering.
- Pagination.
- Farmer-specific access control.
- Validation using the established validation approach.

Frontend:

- Farmer listing page.
- Farmer creation form.
- Farmer details page.
- Farmer editing form.
- Search and filter controls.
- Loading, empty and error states.

Rules:

- FARMER users must access only their own records.
- OWNER and MANAGER can access permitted farmer records.
- Do not expose sensitive account information unnecessarily.

Acceptance criteria:

- Farmer CRUD workflows work.
- Role restrictions work.
- Validation works.
- API and frontend integration works.

### Phase A2 — Field management

**Objective:** Implement farmer-owned agricultural field records.

Backend:

- Create field.
- Update field.
- Retrieve field.
- List fields belonging to a farmer.
- Validate field ownership.
- Store field area and selected measurement unit.
- Support field status.

Frontend:

- Field listing.
- Field creation and editing.
- Field details.
- Farmer-to-field association.
- Area and measurement-unit display.

Rules:

- Each field belongs to a farmer.
- Registered field area is the official field record.
- Actual completed job acreage must never overwrite registered field area.
- Do not assume that bigha has a universal conversion value.
- Store or configure region-specific conversions.

Acceptance criteria:

- Farmers can view their own fields.
- Authorized staff can manage field records.
- Field area and unit are stored correctly.
- Ownership validation is tested.

### Phase A3 — Machinery and fleet management

**Objective:** Implement agricultural machinery records.

Backend:

- Machinery creation and editing.
- Machinery listing and details.
- Machinery category management.
- Machinery status management.
- Availability status.
- Machinery specifications.
- Rental-rate configuration.
- Machine compatibility information.
- Maintenance-unavailable status integration.

Frontend:

- Machinery dashboard.
- Machinery listing.
- Machinery registration form.
- Machinery details.
- Status indicators.
- Category and availability filters.

Example categories:

- Tractor
- Rotavator
- Seed drill
- Combine harvester
- Straw reaper
- Battery sprayer
- Water pump

Rules:

- A machine must not be allocated when unavailable.
- Historical booking and invoice rates must remain accurate when current rates change.
- Machinery status must be consistent with maintenance availability.

Acceptance criteria:

- Machinery CRUD works.
- Categories and statuses work.
- Rate changes do not alter historical invoices.
- Unavailable machinery cannot be allocated.

### Phase A4 — Booking management

**Objective:** Implement the farmer machinery booking workflow.

Backend:

- Farmer booking creation.
- Booking details retrieval.
- Booking listing.
- Booking cancellation according to business rules.
- Booking status updates.
- Manager booking approval or rejection.
- Requested machinery and acreage.
- Preferred date and time.
- Booking history.

Frontend:

- Farmer booking form.
- Booking history.
- Booking details.
- Manager booking queue.
- Approve and reject actions.
- Booking status badges.

Suggested booking statuses:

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

- A booking represents what the farmer requested.
- A booking is not the same as a job.
- A booking must not automatically become an invoice.
- A booking must preserve requested acreage separately from actual completed acreage.

Acceptance criteria:

- Farmer can create a booking.
- Manager can review it.
- Booking status transitions are validated.
- Unauthorized booking access is rejected.

### Phase A5 — Intelligent scheduling and allocation

**Objective:** Implement safe scheduling and resource allocation.

Backend:

- Allocate compatible machinery.
- Allocate operators.
- Validate machinery availability.
- Validate operator availability and shifts.
- Prevent overlapping machinery reservations.
- Prevent overlapping operator assignments.
- Consider travel time between jobs.
- Consider scheduling buffers.
- Respect maintenance unavailability.
- Provide scheduling suggestions for Manager approval.

Critical overlap rule:

```text
existingStart < newEnd AND existingEnd > newStart
```

Scheduling rules:

- The same machine cannot be assigned to overlapping jobs.
- The same operator cannot be assigned to overlapping jobs.
- Compatibility must be checked before allocation.
- Travel time must be considered when scheduling jobs in different villages or fields.
- Scheduling suggestions are not final allocations until Manager approval.
- Prevent race conditions through appropriate transaction and database constraints where possible.

Frontend:

- Scheduling calendar.
- Daily and weekly views.
- Allocation interface.
- Availability indicators.
- Conflict warnings.
- Suggested scheduling options.
- Manager approval action.

Acceptance criteria:

- Overlapping allocations are rejected.
- Unavailable machines cannot be scheduled.
- Operators cannot receive conflicting assignments.
- Manager can review and approve suggestions.

### Phase A6 — Job creation and operator assignment

**Objective:** Convert approved bookings into operational jobs.

Backend:

- Create job from approved booking.
- Assign machinery.
- Assign operator.
- Store scheduled date and time.
- Store expected acreage.
- Store job location and field reference.
- Track job status.
- Retrieve assigned jobs.

Frontend:

- Job creation and allocation screen.
- Job listing.
- Job details.
- Operator assignment.
- Job status timeline.
- Operator job dashboard.

Suggested job statuses:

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
- Booking data must remain intact.
- Job execution data must be stored separately.
- Only authorized users may assign or modify jobs.

Acceptance criteria:

- Approved booking can generate a job.
- Job assignment works.
- Operator sees assigned jobs.
- Job status transitions are validated.

### Phase A7 — Job execution and verification

**Objective:** Implement the operator's field execution workflow.

Backend:

- Operator starts a job.
- Record start time.
- Record initial meter reading where applicable.
- Operator ends a job.
- Record end time.
- Record final meter reading where applicable.
- Record actual completed acreage.
- Allow photo evidence uploads.
- Submit completed job for verification.
- Allow Manager verification.
- Allow Farmer confirmation or dispute.
- Maintain job execution history.

Frontend:

- Operator assigned-jobs screen.
- Start-job action.
- End-job action.
- Meter-reading form.
- Actual acreage form.
- Photo upload.
- Job submission.
- Manager verification screen.
- Farmer confirmation and dispute screen.

Rules:

- Actual completed acreage must be separate from registered field area and requested acreage.
- Only assigned operators can execute their jobs.
- A job cannot be verified without required execution information.
- Farmer disputes must be recorded.
- Verification history must be preserved.

Acceptance criteria:

- Operator can start and complete a job.
- Actual execution data is saved.
- Evidence is associated with the correct job.
- Manager can verify or reject completion.
- Farmer can confirm or dispute according to permissions.

### Phase A8 — Operational integration and stabilization

**Objective:** Stabilize all Developer A modules and prepare them for integration.

Tasks:

- Verify farmer-to-field relationships.
- Verify machinery-to-booking relationships.
- Verify booking-to-job conversion.
- Verify scheduling conflict checks.
- Verify operator assignment.
- Verify job execution and verification.
- Test all API endpoints.
- Test role and ownership restrictions.
- Resolve module-level bugs.
- Improve loading, empty and error states.
- Verify responsive UI.
- Ensure Developer A modules use the shared foundation.
- Prepare integration notes for Developer B and the main branch.

Acceptance criteria:

- All Developer A modules work together.
- No duplicate shared infrastructure exists.
- All relevant tests pass.
- Client and server builds pass.
- Integration documentation is updated.

---

## 4. Git commit policy — Developer A

The overall project must have at least 40 meaningful commits. The recommended target is at least three meaningful commits for each of the eight phases.

That gives Developer A a target of at least 24 meaningful commits.

Suggested commit pattern:

```text
feat(farmers): add farmer management APIs
feat(farmers): build farmer management interface
test(farmers): add farmer workflow tests

feat(fields): add field management APIs
feat(fields): implement field management UI
test(fields): verify field ownership and area validation
```

Continue this pattern for all eight phases.

Rules:

- Commit after logically complete and tested changes.
- Do not create empty commits.
- Do not create meaningless commits just to reach the target.
- Do not commit secrets, environment files or generated sensitive data.
- Use descriptive commit messages.
- Push completed phase commits to `developer-A`.
- Never commit directly to `main`.

At the end of each phase, report the commit hashes.

---

## 5. Developer A integration contract

Developer A must coordinate with Developer B on:

- Shared user and role models.
- Common API response format.
- Shared frontend layout and navigation.
- Common UI components.
- Shared Prisma naming conventions.
- Booking, job and invoice relationships.
- Job verification events needed by finance and payroll.

Developer A owns operational booking and job execution. Developer B may consume verified job information but must not independently recreate the job execution module.

---

## 6. Final completion requirements

Developer A is complete only when all eight phases are approved and the following are verified:

- Farmer management.
- Field management.
- Machinery management.
- Booking management.
- Scheduling and allocation.
- Job creation.
- Operator execution.
- Job verification.
- Operational tests.
- Build success.
- Meaningful Git history.
- Integration documentation.

**Final instruction:** Implement only the phase explicitly authorized by the user. Stop after every phase and wait for approval.