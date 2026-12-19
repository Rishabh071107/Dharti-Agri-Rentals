# Dharti Agri Rentals — UI/UX Design System

> **Document Purpose:** This document is the single source of truth for the visual design, UI components, interaction patterns, layouts, and responsive behavior of Dharti Agri Rentals.
>
> **Design Direction:** Odoo-inspired enterprise ERP interface with a professional agricultural operations identity.
>
> **Important:** All frontend developers and AI coding agents must read and follow this document before implementing or modifying UI components.

---

# 1. Design Vision

Dharti Agri Rentals is an agricultural machinery rental and operations management platform.

The interface must communicate:

- Enterprise professionalism.
- Reliability and operational transparency.
- Efficient agricultural resource management.
- Ease of use for both office staff and field operators.
- Clear visibility into bookings, machinery, jobs, payments, and maintenance.
- Consistent visual identity across all user roles.

The application should look like a commercial enterprise ERP product, not a generic dashboard template.

## 1.1 Design Principles

1. **Clarity over decoration:** Every component must serve a functional purpose.
2. **Consistency:** Reuse shared components and design tokens.
3. **Operational efficiency:** Frequently used actions must be easy to locate.
4. **Data readability:** Tables, metrics, statuses, and financial information must be easy to scan.
5. **Role-based simplicity:** Display only the navigation and actions relevant to each role.
6. **Responsive usability:** The interface must work on desktop, tablet, and mobile.
7. **Accessibility:** Provide visible focus states, readable contrast, and keyboard navigation.

## 1.2 Avoid

- Generic dashboard templates.
- Excessive gradients.
- Glassmorphism.
- Emojis as interface icons.
- Excessive decorative cards.
- Unnecessary animations.
- Oversized typography.
- Generic stock photographs.
- Inconsistent colors and component styles.
- Repeated custom CSS for components that should be reusable.

---

# 2. Technology and Styling Rules

## 2.1 Frontend Technology

- React
- Vite
- JavaScript or TypeScript according to the existing project setup.
- React Router for navigation, if already used.
- Lucide React for icons.
- Recharts for data visualizations, where required.

## 2.2 Styling Strategy

**Use centralized plain CSS. Do not introduce Tailwind CSS.**

The project must use a consistent styling architecture.

Recommended structure:

```text
client/src/
├── components/
│   └── ui/
│       ├── Button.jsx
│       ├── Input.jsx
│       ├── Select.jsx
│       ├── Badge.jsx
│       ├── Modal.jsx
│       ├── DataTable.jsx
│       ├── PageHeader.jsx
│       ├── StatCard.jsx
│       ├── Alert.jsx
│       ├── LoadingSpinner.jsx
│       └── EmptyState.jsx
│
├── styles/
│   ├── variables.css
│   ├── global.css
│   ├── components.css
│   ├── layout.css
│   └── responsive.css
│
└── ...
```

Adapt this structure to the existing project instead of duplicating components or creating unnecessary folders.

### Styling rules

- Define design tokens centrally.
- Use reusable CSS classes.
- Avoid inline styles unless a genuinely dynamic value requires them.
- Do not introduce a second design system.
- Do not use arbitrary colors throughout individual components.
- Keep component styles modular and predictable.
- Reuse existing UI components wherever possible.

---

# 3. Brand Identity and Color System

## 3.1 Primary Brand Palette

Use the established Odoo-inspired plum/purple visual identity as the primary interface accent.

| Token | Color | Usage |
|---|---|---|
| Primary | `#714B67` | Primary buttons, active navigation, brand elements |
| Primary Hover | `#5F3D56` | Hover and pressed states |
| Primary Light | `#F3E9F1` | Selected backgrounds and subtle highlights |
| Page Background | `#F8F9FA` | Main application background |
| Surface | `#FFFFFF` | Cards, forms, tables, modals |
| Primary Text | `#212529` | Headings and important text |
| Secondary Text | `#6C757D` | Supporting information |
| Border | `#DEE2E6` | Dividers, input borders, card borders |
| Muted Background | `#F1F3F5` | Secondary surfaces |
| Sidebar | `#1E293B` | Application navigation |

Do not introduce unrelated colors for individual modules.

## 3.2 Semantic Status Colors

| Status | Color | Usage |
|---|---|---|
| Success | Green | Completed, paid, verified, active |
| Warning | Amber | Pending, awaiting approval, due soon |
| Danger | Red | Failed, overdue, cancelled, critical |
| Information | Blue | Informational notices and scheduled activities |

Always display a text label alongside status colors. Do not communicate status using color alone.

## 3.3 Agricultural Domain Statuses

Use consistent status badges for domain-specific records.

Examples:

- Booking: Requested, Approved, Scheduled, Rejected, Cancelled.
- Job: Assigned, In Progress, Completed, Awaiting Verification, Disputed.
- Invoice: Draft, Issued, Partially Paid, Paid, Overdue.
- Machine: Available, Reserved, In Use, Under Maintenance, Inactive.
- Maintenance: Scheduled, In Progress, Completed.
- Subsidy: Not Started, Applied, Under Review, Approved, Rejected, Received.

Use the same badge component throughout the application.

---

# 4. Typography System

Use a consistent typography hierarchy.

## 4.1 Font Families

Recommended font hierarchy:

- **Outfit:** Page titles and major headings.
- **Inter:** Body text, forms, tables, and general content.
- **DM Sans:** Navigation labels and compact interface labels.
- **Space Grotesk:** Large dashboard metrics and numeric highlights.

Load fonts centrally. Avoid importing fonts separately in individual components.

For authentication pages, use **Inter throughout** to maintain a clean and consistent form experience.

## 4.2 Typography Scale

| Element | Recommended Size | Weight |
|---|---:|---|
| Main page heading | 24–28px | 600 |
| Section heading | 18–20px | 600 |
| Card heading | 15–16px | 600 |
| Body text | 14px | 400 |
| Form label | 13–14px | 500 |
| Table content | 13–14px | 400 |
| Supporting text | 12–13px | 400 |
| Dashboard metric | 26–32px | 600 |

Avoid oversized headings and excessive font-weight variation.

---

# 5. Spacing, Borders, and Shadows

## 5.1 Spacing Scale

Use a consistent 4px-based spacing system.

| Token | Value |
|---|---:|
| XS | 4px |
| SM | 8px |
| MD | 12px |
| LG | 16px |
| XL | 24px |
| 2XL | 32px |
| 3XL | 48px |
| 4XL | 64px |

## 5.2 Border Radius

- Small controls: 4px.
- Standard inputs and buttons: 8px.
- Cards and panels: 8–12px.
- Pills and status badges: Full radius.

## 5.3 Shadows

Use restrained shadows.

- Prefer borders over heavy shadows.
- Avoid large floating shadows.
- Use a subtle shadow for dropdowns, popovers, and modals.
- Keep cards visually grounded within the page.

---

# 6. Shared UI Component Standards

All modules must use reusable UI components.

## 6.1 Buttons

Create a reusable Button component with the following variants:

- Primary
- Secondary
- Outline
- Danger
- Ghost

Requirements:

- Consistent height and padding.
- Clear hover and focus states.
- Disabled state.
- Loading state.
- Optional Lucide icon.
- Consistent border radius.

Primary buttons must use the primary brand color.

## 6.2 Form Controls

Create reusable components for:

- Text input.
- Email input.
- Password input.
- Number input.
- Textarea.
- Select.
- Date picker.
- Checkbox.
- Radio group.

Requirements:

- Visible labels.
- Consistent input heights.
- Clear focus indicators.
- Inline validation messages.
- Disabled and error states.
- Accessible labels and keyboard navigation.

## 6.3 Status Badges

Use a shared Badge component.

Requirements:

- Consistent padding.
- Small readable typography.
- Semantic colors.
- Text labels.
- No emojis.

## 6.4 Alerts

Support:

- Success.
- Warning.
- Error.
- Information.

Use a Lucide icon, a short heading where appropriate, and a clear message.

## 6.5 Data Tables

Create a reusable DataTable component.

Requirements:

- Clear column headings.
- Consistent row height.
- Subtle row dividers.
- Readable numeric values.
- Status badges.
- Row actions.
- Loading state.
- Empty state.
- Responsive behavior.
- Pagination where required.

Tables should prioritize information density without becoming visually crowded.

## 6.6 Modals and Dialogs

Requirements:

- Clear title.
- Short explanatory text where needed.
- Consistent form spacing.
- Primary and secondary actions.
- Accessible close behavior.
- Confirmation for destructive actions.

## 6.7 Icons

Use **Lucide React exclusively** for interface icons.

- Keep icon sizes consistent.
- Use icons that communicate the action or concept clearly.
- Avoid decorative icon overload.
- Do not use emojis as replacements for icons.

---

# 7. Application Layout

## 7.1 Main Application Shell

Use a consistent enterprise ERP layout.

```text
┌──────────────────────────────────────────────────────────────┐
│                         TOPBAR                               │
├────────────────┬─────────────────────────────────────────────┤
│                │                                             │
│    SIDEBAR     │                 MAIN CONTENT                │
│                │                                             │
│   Navigation   │   Page Header                               │
│   Menu         │   Breadcrumbs                               │
│                │   Metrics / Filters                         │
│                │   Tables / Forms / Charts                   │
│                │                                             │
│                │                                             │
└────────────────┴─────────────────────────────────────────────┘
```

### Sidebar

- Desktop width: approximately 256px.
- Dark background: `#1E293B`.
- Brand logo and application name at the top.
- Role-specific navigation.
- Clear active navigation state.
- Consistent Lucide icons.
- Collapsible behavior where appropriate.

### Topbar

- Height: approximately 64px.
- Page context or breadcrumb.
- Notification area if implemented.
- Language selector.
- User profile menu.
- Logout action.

### Main Content

- Light neutral background.
- Consistent page padding.
- Clear page heading.
- Supporting description where required.
- Primary page action.
- Content organized into sections.

## 7.2 Role-Based Navigation

Display only the navigation items relevant to the authenticated role.

### Owner

- Overview
- Bookings
- Machinery
- Farmers
- Jobs
- Finance
- Reports
- Maintenance
- Settings

### Manager

- Overview
- Booking Requests
- Scheduling
- Machinery
- Farmers
- Job Management
- Invoices
- Maintenance

### Operator

- My Assignments
- Job Details
- Start / End Job
- Field Measurements
- Job History

### Farmer

- My Dashboard
- Request Machinery
- My Bookings
- My Fields
- Job History
- Invoices and Payments
- Profile

Mechanic navigation should expose only the maintenance functions assigned to that role if a separate mechanic role is implemented.

These menus are presentation rules. Backend authorization must remain the source of truth for access control.

---

# 8. Dashboard Design

Each role should have a dashboard appropriate to its responsibilities.

## 8.1 Owner Dashboard

Prioritize business visibility.

Possible metrics:

- Total Revenue.
- Outstanding Payments.
- Total Bookings.
- Active Jobs.
- Available Machinery.
- Machines Under Maintenance.

Recommended visualizations:

- Revenue trends.
- Booking trends.
- Machinery utilization.
- Outstanding payment overview.

Do not display pending subsidy claims as received revenue.

## 8.2 Manager Dashboard

Prioritize daily operations.

Possible sections:

- New Booking Requests.
- Pending Approvals.
- Today's Schedule.
- Active Jobs.
- Available Machines.
- Operator Availability.
- Maintenance Alerts.

Provide quick actions for approving requests and assigning resources.

## 8.3 Operator Dashboard

Prioritize mobile-friendly job execution.

Display:

- Today's Assignments.
- Upcoming Jobs.
- Active Job.
- Assigned Machine.
- Farmer and Field Details.
- Job Start and End actions.
- Meter Readings.
- Completed Acreage Entry.

Important field actions must be accessible without navigating through multiple pages.

## 8.4 Farmer Dashboard

Prioritize booking and payment visibility.

Display:

- Request Machinery.
- Upcoming Bookings.
- Booking Status.
- Completed Jobs.
- Registered Fields.
- Outstanding Payments.
- Recent Invoices.

---

# 9. Agricultural Operations UI Patterns

The interface must represent the actual agricultural rental workflow clearly.

## 9.1 Machinery Register

Display machinery in a structured table or list.

Suggested fields:

- Machine Name.
- Machine Category.
- Registration Number.
- Capacity.
- Current Status.
- Hourly or Acreage Rate.
- Last Maintenance Date.
- Actions.

Use clear availability badges.

## 9.2 Booking Management

Booking pages should clearly show:

- Farmer.
- Village.
- Field.
- Requested Machine.
- Requested Date.
- Requested Time.
- Requested Acreage.
- Booking Status.

Use filters for date, village, machinery category, and status.

The booking record represents what the farmer requested. Do not treat it as proof of the work actually completed.

## 9.3 Scheduling Interface

Provide a clear schedule view.

- Date and time.
- Assigned machine.
- Assigned operator.
- Farmer and village.
- Job duration.
- Scheduling status.

Visually distinguish unavailable resources and overlapping allocations.

Scheduling validation must be enforced by the backend. The frontend should communicate conflicts clearly.

## 9.4 Job Execution

The operator workflow must be simple and usable on mobile devices.

Display:

- Job information.
- Farmer details.
- Field details.
- Assigned machinery.
- Start Job action.
- Start meter reading.
- End meter reading.
- Actual completed acreage.
- Working hours.
- Supporting photos, where implemented.
- Complete Job action.

Registered field acreage and actual completed acreage must be presented as separate values.

## 9.5 Invoice and Payment UI

Display:

- Invoice Number.
- Farmer.
- Job Reference.
- Service Details.
- Completed Acreage or Hours.
- Applied Rate.
- Total Amount.
- Paid Amount.
- Outstanding Amount.
- Payment Status.

Use readable financial formatting and clear payment statuses.

## 9.6 Maintenance Management

Display:

- Machine.
- Maintenance Type.
- Reported Issue.
- Scheduled Date.
- Assigned Mechanic.
- Maintenance Status.
- Cost, where recorded.

Highlight overdue and upcoming maintenance.

## 9.7 Operator Payroll

Display:

- Operator.
- Verified Working Hours.
- Hourly Wage.
- Calculated Amount.
- Payment Status.

Use verified hours for payroll calculations. Do not visually imply that unverified hours are approved wages.

## 9.8 Subsidy Tracking

Display:

- Machinery.
- Scheme Name.
- Application Date.
- Claimed Amount.
- Application Status.
- Approved Amount.
- Received Amount.

Clearly distinguish pending, approved, and received amounts. Do not present an estimated subsidy as confirmed income.

---

# 10. Authentication UI — Premium Enterprise Design

The authentication experience must create a professional first impression suitable for an enterprise ERP product.

Redesign all authentication pages using a unified visual language:

- Login.
- Employee Registration.
- Forgot Password.
- Reset Password.

The authentication design must be consistent with the overall Dharti Agri Rentals design system.

## 10.1 Design Vision

Implement a premium split-screen authentication layout.

The interface must communicate:

- Enterprise professionalism.
- Reliability and security.
- Agricultural operational intelligence.
- Simplicity and usability.
- Consistent Dharti Agri Rentals branding.

Avoid generic login templates, excessive gradients, glassmorphism, emojis, unnecessary decorative cards, excessive animations, oversized typography, and generic stock photographs.

## 10.2 Desktop Layout

Use a full-height split-screen layout.

- Brand panel: approximately 48% of viewport width.
- Authentication panel: approximately 52% of viewport width.
- Both panels occupy the full viewport height.
- Authentication form centered vertically and horizontally.
- Maximum form width: 420px.

### Left Panel — Brand Experience

Use the primary brand background:

`#714B67`

Display:

- Dharti Agri Rentals logo and product name at the top.
- White typography.
- Subtle neutral accents.
- A concise product message.
- Three capability highlights.
- An understated custom illustration.
- A footer.

Suggested headline:

**"Powering smarter agricultural operations."**

Suggested supporting description:

"One platform to manage agricultural machinery rentals, streamline field operations and keep every booking, job and payment organized."

Capability highlights:

1. Machinery & Fleet Management.
2. Intelligent Booking & Scheduling.
3. Field Operations & Business Insights.

Use Lucide React icons.

### Illustration

Create a custom SVG or CSS illustration representing agricultural machinery rental operations.

Possible elements:

- Tractor or agricultural equipment symbols.
- Connected machinery nodes.
- Booking and scheduling flow.
- Field and acreage representation.
- Resource allocation visualization.
- Subtle geometric patterns.

The illustration must be elegant and understated.

Do not use generic stock photographs.

### Footer

Display:

"Smart Agricultural Equipment Rental Management"

Include a subtle copyright notice.

### Right Panel — Authentication

- White background.
- Centered form.
- Maximum width of 420px.
- Clear heading and subtitle.
- Consistent form spacing.
- Primary action visually dominant.

Suggested login heading:

**"Welcome back"**

Subtitle:

"Sign in to access your workspace."

## 10.3 Login Form

### Work Email

Label: Work Email

Placeholder: `name@organization.com`

Requirements:

- Visible label.
- Appropriate email input type.
- Inline validation.
- Consistent border and focus state.

### Password

Label: Password

Requirements:

- Secure password input.
- Password visibility toggle.
- Lucide `Eye` and `EyeOff` icons.
- Clear validation feedback.

### Additional Controls

- Remember me checkbox.
- Forgot password link.
- Primary Sign In button.
- Secondary Create Employee Account link.

Use a clear visual hierarchy. The Sign In button must be the dominant action.

## 10.4 Authentication Interactions

All controls must be functional.

Implement:

- Email validation.
- Password visibility toggle.
- Remember me functionality.
- Forgot password navigation.
- Employee registration navigation.
- Submit loading state.
- Duplicate submission prevention.
- Clear authentication error messages.
- Caps Lock warning.
- Keyboard navigation.
- Accessible focus indicators.

When authentication fails, show a professional inline error or toast.

Do not reveal whether a particular email address exists.

Never store passwords in browser storage.

Remember me behavior must follow the existing authentication implementation and security model. Do not introduce insecure credential persistence.

Do not change existing authentication API contracts.

## 10.5 Employee Registration

Apply the same visual language as the login page.

Include:

- Dharti Agri Rentals branding.
- Clear page heading.
- Short explanatory subtitle.
- Consistent form controls.
- Password visibility toggle where appropriate.
- Validation messages.
- Loading state.
- Registration success and error states.
- Link back to login.

Public self-registration must not allow users to assign themselves privileged roles such as Owner or Manager. Preserve the existing registration business rules and role-assignment mechanism.

## 10.6 Forgot Password

Use the same authentication layout.

Include:

- Heading: "Forgot your password?"
- Short explanatory text.
- Email field.
- Submit button.
- Back to Login link.
- Loading state.
- Success and error feedback.

Do not reveal whether an email address exists. Use a neutral confirmation message.

## 10.7 Reset Password

Use the same design system.

Include:

- New Password.
- Confirm Password.
- Password visibility controls.
- Password validation feedback.
- Reset Password action.
- Loading state.
- Success and error feedback.
- Link to Login after successful reset.

Preserve the existing token validation and reset-password API behavior.

## 10.8 Authentication Visual Specifications

| Property | Specification |
|---|---|
| Primary | `#714B67` |
| Primary Hover | `#5F3D56` |
| Page Background | `#F8F9FA` |
| Form Surface | `#FFFFFF` |
| Primary Text | `#212529` |
| Secondary Text | `#6C757D` |
| Borders | `#DEE2E6` |
| Typography | Inter throughout |
| Input Height | 48px |
| Button Height | 48px |
| Border Radius | 8px |
| Form Width | Maximum 420px |

Use subtle borders and restrained shadows.

## 10.9 Responsive Authentication Layout

### Desktop

- Full-height split-screen.
- Brand panel approximately 48%.
- Authentication panel approximately 52%.
- Full illustration.

### Tablet

- Maintain split layout when sufficient space is available.
- Reduce illustration size.
- Reduce decorative elements.
- Preserve readable form width and spacing.

### Mobile

- Hide the large brand illustration.
- Display compact Dharti Agri Rentals branding above the form.
- Use a single-column layout.
- Provide appropriate horizontal padding.
- Prevent horizontal overflow.
- Keep all authentication controls accessible.
- Ensure buttons and inputs remain comfortably touchable.

## 10.10 Authentication Implementation Restrictions

Before implementation:

1. Inspect existing authentication components.
2. Identify login and registration routes.
3. Inspect authentication API integration.
4. Review current CSS variables.
5. Identify reusable UI components.

Then implement the redesign.

Important restrictions:

- Do not rebuild the backend.
- Do not change Prisma models.
- Do not change authentication endpoints.
- Do not break JWT authentication.
- Do not remove existing functionality.
- Do not introduce mock authentication.
- Do not add unnecessary dependencies.
- Do not introduce Tailwind CSS.
- Do not create a separate inconsistent design system.
- Reuse existing components where appropriate.

## 10.11 Authentication Testing

Verify:

- Successful login.
- Failed login.
- Empty field validation.
- Invalid email validation.
- Password visibility.
- Remember me behavior.
- Forgot password navigation.
- Registration navigation.
- Reset password behavior.
- Loading and error states.
- Duplicate submission prevention.
- Desktop responsiveness.
- Tablet responsiveness.
- Mobile responsiveness.
- Keyboard navigation and visible focus states.

Run the existing frontend build and resolve errors introduced by the redesign.

Inspect the actual rendered pages in the browser. Do not consider the redesign complete merely because the code compiles.

---

# 11. Responsive Application Design

The application must support desktop, tablet, and mobile devices.

## Desktop

- Full sidebar.
- Full topbar.
- Multi-column dashboards.
- Full data tables.
- Comfortable content spacing.

## Tablet

- Collapsible sidebar.
- Reduced dashboard columns.
- Responsive tables.
- Appropriate form widths.

## Mobile

- Sidebar becomes a navigation drawer or mobile menu.
- Single-column dashboard layout.
- Stacked forms.
- Touch-friendly buttons.
- Tables may use horizontal scrolling or responsive record cards.
- Operator job execution must be especially mobile-friendly.
- Avoid horizontal page overflow.

Use responsive CSS breakpoints consistently. Do not implement unrelated breakpoints in every component.

---

# 12. Language and Localization

The application must support English and Hindi.

Requirements:

- Provide a language selector in the application shell.
- Use centralized translation resources.
- Do not hardcode user-facing text throughout components.
- Keep layouts flexible for longer translated labels.
- Format dates, numbers, and currency consistently.
- Use a suitable Indian currency display format for rupee values.

Agricultural area units must support the units configured for the relevant region. Do not assume that a unit such as bigha has a universal conversion.

---

# 13. Charts and Data Visualization

Use Recharts for dashboard charts where appropriate.

Requirements:

- Use the established color palette.
- Keep charts readable.
- Include meaningful labels and legends.
- Avoid unnecessary 3D effects.
- Avoid excessive gradients and decoration.
- Provide useful empty states when no data exists.
- Use consistent date and currency formatting.

Recommended chart types:

- Revenue trends: Line chart.
- Booking trends: Bar chart.
- Machinery utilization: Bar or donut chart.
- Payment status: Donut chart.

Charts must represent actual backend data. Do not introduce mock values into production-facing dashboards.

---

# 14. Accessibility and Interaction Standards

All interactive components must provide:

- Keyboard accessibility.
- Visible focus indicators.
- Appropriate labels.
- Readable contrast.
- Clear disabled states.
- Meaningful button text.
- Accessible validation feedback.

Additional requirements:

- Use semantic HTML.
- Associate form labels with their inputs.
- Do not rely on color alone to convey status.
- Avoid unexpected navigation.
- Provide confirmation for destructive actions.
- Prevent accidental duplicate form submissions.

Animations should be minimal and purposeful.

---

# 15. Implementation Guidelines for AI Coding Agents

This document is the visual source of truth.

Before changing frontend code:

1. Read this entire design document.
2. Inspect the existing frontend structure.
3. Inspect current CSS variables and global styles.
4. Identify existing shared UI components.
5. Understand existing routes and authentication flows.
6. Reuse existing components where appropriate.

During implementation:

- Follow the color palette and typography system.
- Use centralized CSS variables.
- Use shared components.
- Use Lucide React icons.
- Preserve existing business logic.
- Preserve existing API contracts.
- Do not introduce Tailwind CSS.
- Do not create duplicate design tokens.
- Do not introduce unnecessary dependencies.
- Do not hardcode mock production data.
- Maintain responsive behavior.

After implementation:

1. Run the frontend build.
2. Resolve introduced errors.
3. Test relevant interactions.
4. Inspect the rendered UI in the browser.
5. Check desktop, tablet, and mobile layouts.
6. Refine spacing, alignment, typography, and visual hierarchy.
7. Report files modified, functionality preserved, testing performed, build status, and remaining issues.

**Do not stop at a technically working interface. The rendered result must meet the visual quality expectations in this document.**

---

# 16. Final Design Quality Checklist

Before considering any UI module complete, verify:

- [ ] Uses the approved brand colors.
- [ ] Follows the typography hierarchy.
- [ ] Uses centralized CSS variables.
- [ ] Reuses shared UI components.
- [ ] Uses Lucide React icons.
- [ ] Has consistent spacing and alignment.
- [ ] Has clear loading, empty, success, and error states.
- [ ] Has appropriate responsive behavior.
- [ ] Supports keyboard navigation where applicable.
- [ ] Does not introduce unnecessary dependencies.
- [ ] Does not use Tailwind CSS.
- [ ] Does not break existing functionality.
- [ ] Has been visually inspected in the browser.

---

**End of Design System — Dharti Agri Rentals**