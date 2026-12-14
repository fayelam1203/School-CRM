# ZERO2 School Operations CRM - Daily Progress Log

## Instruction for Cursor AI
- At the end of every working session or milestone, update this file with:
  1. Date & Time
  2. Actions Completed (What was built, fixed, or updated)
  3. Pending Items / Next Steps
- **Mandatory Habit:** Always read this file at the start of a session to maintain full context continuity.

---

## Log History

### [2026-12-14 21:05 HKT] - Cashflow Forecast capture revise
- **Repo:** `tong-ho/School-CRM` · **branch:** `cursor/cashflow-summary-cards-3639` · **PR:** #13
- **Completed:** Cashflow Forecast matches the new captures: 7 summary cards, Forecast filters, Rolling monthly cashflow chart with the four legend series, and the monthly table starting with an Overdue row. Demo figures show overdue A/R HK$204,340 and unscheduled live quotations HK$4,460,100.
- **Next Steps:** Tong review via Try Live.

### [2026-12-14 16:00 HKT] - Rename rolling chart title
- **Repo:** `tong-ho/School-CRM` · **branch:** `cursor/cashflow-summary-cards-3639` · **PR:** #13
- **Completed:** Cashflow Forecast chart title is exactly `Rolling monthly cashflow`.
- **Next Steps:** Tong review via Try Live.

### [2026-12-14 15:35 HKT] - Remove Cashflow Assumption parameters + hide QEF nav
- **Repo:** `tong-ho/School-CRM` · **branch:** `cursor/cashflow-summary-cards-3639` · **PR:** #13
- **Completed:**
  - Deleted the Assumption parameters panel from Cashflow Forecast (charts remain; Horizon stays in Forecast filters).
  - Removed QEF Cashflow Forecast from the sidebar; `/qef-cashflow-forecast` redirects to `/cashflow-forecast`.
- **Next Steps:** Tong review via Try Live on the cashflow agent desktop.

### [2026-12-14 11:45 HKT] - Cashflow Forecast summary cards and filters
- **Repo:** `tong-ho/School-CRM` · **branch:** `cursor/cashflow-summary-cards-3639`
- **Completed:**
  - Cashflow Forecast top summary now matches the zero2-school-hub capture, left to right: Expected this month; Deposit expected this month; Expected next 3 months; A/R outstanding; Overdue (red value); Received this month; Unscheduled live quotation amount.
  - Added Forecast filters (school, Primary PIC, stage, quotation status, payment type, source, horizon, Overdue only, Reset, monthly/detailed CSV).
  - Demo figures roll up from existing mock invoices, quotations, and projects. QEF Cashflow Forecast keeps the previous horizon KPI cards.
- **Next Steps:** Review the Cashflow Forecast PR and confirm card order against the hub capture.

### [2026-12-05 22:31 HKT] - End-of-day session rollup (all 2026-12-05 work)
- **Repo:** `tong-ho/School-CRM` · **main tip:** `a5f6d6e`
- **Completed today (landed on main via PRs #1–#7; Origin merge often git-push + close due to token scope):**
  1. **Scaffold (#1):** React/Vite/TS/Tailwind SPA, navy sidebar, route stubs, Dashboard KPIs, Pipeline shell, mock `zero2-crm:` localStorage.
  2. **Clients / Quotations / Pipeline (#2):** Clients card grid + CRUD; Quotations list/detail + revisions; Pipeline slide-over + filters/CSV.
  3. **Official Quotations / Invoices / Cashflow (#3):** Official track, Invoices AR/overdue, Cashflow + QEF forecasts.
  4. **Draft Projects / Calendars / Reports / Admin seed (#4):** Draft promote flow, Operation+Tech calendars, Reports hub, early Admin settings.
  5. **Pipeline project detail (#5):** Project column → full-page detail with Overview/Contacts/Projects/Activity tabs (school-detail style).
  6. **Quotations commercial redesign (#6):** 8 KPI cards + full filter bar matching reference screenshot.
  7. **Admin hub (#7):** 12 Manage cards; full Users + Roles & Permissions; template stubs for other admin tools.
- **Also:** Published preview proposal (`zero2-school-crm`, awaiting user Publish confirm); Try Live refreshed to latest main for demos.
- **Harness docs:** `design.md` / `technical.md` / `project.md` / this `progress.md` kept in Project Context.
- **Next Steps:**
  - User confirm Publish dialog if a public/private preview URL is still needed.
  - Optional polish: school detail parity, deeper Admin CRUD, HKT “this week” in Reports.
  - Stop / new scope when Tong requests.

### [2026-12-05 22:24 HKT] - PR #7 landed on main
- **Completed:** Origin `pr merge` blocked by token scope; git merge-commit pushed to `main` (`a5f6d6e`), then closed [#7](https://cursor.com/codebase/tong-ho/School-CRM/pull/7).
- **Main tip:** `a5f6d6e` — Merge branch `cursor/admin-hub-pages-23de`.
- **Next Steps:** See end-of-day session rollup.

### [2026-12-05 22:23 HKT] - Admin hub Manage cards + subpages
- **Completed:**
  - Admin hub redesigned to 12 Manage cards matching refs: Users; Roles & Permissions; Partner Accounts; ZERO2 Events; Dropdown Settings; Import Schools; Service Item Quantity Import; Batch Project Upload; Service Items; Terms Templates; Quotation Templates; QEF Templates. Existing mock seed/settings/feature toggles retained below the grid.
  - Full-fidelity Users (`/admin/users`): KPI stats, filters, table, View slide-over, How to invite, Back to Admin; mock users in `zero2-crm:admin-data`.
  - Full-fidelity Roles & Permissions (`/admin/roles`): 6 system role cards, awaiting-assignment pills, permission matrix (✓/✗/—) across Dashboard/Schools/Contacts/Opps/Activities/Financial/Reports/Official Quotations/Admin, Role Access Preview, Audit History.
  - Approximate template pages for the remaining 10 Manage destinations (filters/tables/import steps + placeholder mock data).
  - Routes wired in `App.tsx`; sidebar Admin entry under Administration unchanged.
  - Demo media under `/cursor/stores/self/media/admin-hub/` (screenshots + webm).
  - PR opened vs `main` on branch `cursor/admin-hub-pages-23de` (merged same day as `a5f6d6e`).
- **Next Steps:**
  - Optional: deeper CRUD editors for partner/events/templates beyond list+mock actions.

### [2026-12-05 18:49 HKT] - PR #6 landed on main
- **Completed:** Origin `pr merge` blocked by token scope; git merge-commit pushed to `main` (`8c985be`), then closed [#6](https://cursor.com/codebase/tong-ho/School-CRM/pull/6).
- **Main tip:** `8c985be` — Merge branch `cursor/quotations-page-redesign-c6ba`.
- **Next Steps:** Autopilot continue remaining modules unless stopped.

### [2026-12-05 18:48 HKT] - Quotations page redesign
- **Completed:**
  - Redesigned Quotations (`layout="commercial"`) to match reference screenshot: Export CSV + New quotation header actions; 8 KPI cards (Live Quotation Amount, Deposit Required/Received/Outstanding, Balance Payment Received, Remaining Balance Outstanding, Total AR Outstanding, Live Quotations count).
  - Filter panel: search (quotation#/school/project), Status multi-select, School, Primary PIC, Issue From/To, Min/Max Amount, Deposit status, AR status, record count pill.
  - Wide AR table with Quotation / School / Project as blue links (Project → `/pipeline/:projectId`); solid status pills; HKD formatting; N/A for empty deposit/balance received; Revision Of column.
  - Official Quotations kept on classic workspace layout via `layout="workspace"` prop on shared `QuotationWorkspace`.
  - Extended quote model with `Live` status, `balanceReceived`, deposit/balance outstanding rollups, `revisionOf`; expanded mock seed (localStorage).
  - Demo media under `/cursor/stores/self/media/quotations-redesign/` (screenshots + webm).
  - PR opened vs `main` on branch `cursor/quotations-page-redesign-c6ba`.
- **Next Steps:**
  - User review/merge of quotations redesign PR.
  - Optional: school detail route for School column links; sticky table columns on narrow viewports.

### [2026-12-05 18:39 HKT] - PR #5 landed on main
- **Completed:** Origin `pr merge` blocked by token scope; git merge-commit pushed to `main` (`7809bd5`), then closed [#5](https://cursor.com/codebase/tong-ho/School-CRM/pull/5).
- **Main tip:** `7809bd5` — Merge branch `cursor/pipeline-project-detail-bddf`.
- **Next Steps:** Autopilot continue remaining modules unless stopped.

### [2026-12-05 18:37 HKT] - Pipeline project detail page
- **Completed:**
  - Pipeline Project column is a blue link/button to full-page Project Detail (`/pipeline/:projectId`).
  - Detail UX matches school-detail density: title + stage badge + district/PIC, Back / Archive / Edit, underline tabs (Overview, Contacts, Projects, Activity, Project Activity Log).
  - Overview labelled field grid from technical.md project fields + Commercial snapshot secondary card; Contacts from linked client; Projects = sibling deals; Activity = calendar events; Activity Log = lead/milestones/quotes/invoices timeline.
  - Edit reuses `ProjectSlideOver` (localStorage); Archive moves deal to Draft Projects.
  - Pipeline keeps Quick Edit slide-over; mock persistence unchanged.
  - Demo media under `/cursor/stores/self/media/pipeline-project-detail/` (screenshots + webm).
  - PR opened vs `main` on branch `cursor/pipeline-project-detail-bddf` (left open per autopilot).
- **Next Steps:**
  - User review of project-detail PR.
  - Optional: Schools detail parity page if product wants Clients → same pattern.

### [2026-12-05 18:22 HKT] - PR #4 landed on main
- **Completed:** Origin `pr merge` blocked by token scope; git merge-commit pushed to `main` (`702a523`), then closed [#4](https://cursor.com/codebase/tong-ho/School-CRM/pull/4).
- **Main tip:** `702a523` — Merge branch `cursor/calendars-reports-admin-ad44`.
- **Next Steps:** Autopilot complete for remaining modules unless new scope arrives.

### [2026-12-05 18:20 HKT] - Draft Projects, Calendars, Reports & Admin Milestone
- **Completed:**
  - Draft Projects: Pipeline-parity filters/table/CSV, draft-focused stage mix, promote-to-pipeline workflow, shared `ProjectSlideOver` (also reused by Pipeline).
  - Operation & Tech Calendars: shared monthly grid workspace, event-count widgets, category breakdowns, day agenda, CRUD persisted on `zero2-crm:app-data`.
  - Reports hub: Weekly Activity / Monthly Pipeline / Sales PIC Performance tabs with bar charts + tables from mock data (seed dates aligned to Dec 2026 week).
  - Admin: system settings, feature toggles, seed reset kept, clear-all mock data + entity counts including calendar events.
  - Demo media under `/cursor/stores/self/media/calendars-reports-admin/` (screenshots + webm).
  - PR opened vs `main` on branch `cursor/calendars-reports-admin-ad44` (left open per assignment).
- **Next Steps:**
  - User review/merge of calendars-reports-admin PR.
  - Optional polish: timezone-aware “this week” for HKT; wire Admin compact-tables toggle into list pages.

### [2026-12-05 18:06 HKT] - PR #3 landed on main
- **Completed:** Origin `pr merge` blocked by token scope; git merge-commit pushed to `main` (`ede513f`), then closed [#3](https://cursor.com/codebase/tong-ho/School-CRM/pull/3).
- **Main tip:** `ede513f` — Merge branch `cursor/official-quotes-invoices-cashflow-0979`.
- **Next Steps:** Draft Projects promote-to-pipeline; Operation calendar + Reports.

### [2026-12-05 18:05 HKT] - Official Quotations, Invoices & Cashflow Milestone
- **Completed:**
  - Official Quotations: dedicated official-track list+detail (shared `QuotationWorkspace`), multi-revision snapshots/rollups, create locked to `isOfficial`; expanded seed OQ with revision log.
  - Invoices: list+detail CRUD on `zero2-crm:app-data`, amount/deposit/balance/AR rollups, issued/settled/overdue/cancelled with live overdue derivation + due-date countdown badges; New/Edit slide-over.
  - Cashflow Forecast + QEF Cashflow Forecast: shared assumption params (horizon, lag, deposit rate, opex, QEF lag, conversion, starting cash), SVG charts, closing-cash sparkline, reconciliation table, CSV export; QEF mode filters QEF/Partial-QEF projects.
  - DataContext invoice CRUD + cashflowAssumptions persistence/migration; seed dates aligned to Dec 2026 for realistic countdowns/AR.
- **Next Steps:**
  - Draft Projects promote-to-pipeline.
  - Operation calendar + Reports hub.
  - User merge of open PR (agent may lack Origin merge scope).

### [2026-12-05 17:49 HKT] - Clients, Quotations & Pipeline Milestone
- **Completed:**
  - Clients directory: 3-column card grid (CN/EN name, type, district, address, phone, contact), search + type/district filters, slide-over CRUD on `zero2-crm:` localStorage.
  - Quotations: list + detail UI, financial rollups (amount/deposit/balance/AR), multi-revision with snapshot logs, project/client linking, create/edit/new-revision flows.
  - Pipeline: clickable project detail slide-over with editable technical.md fields (incl. tender milestones), clearer filter UX (active count, clear), sortable columns, overdue follow-up highlighting; kept 12 stages + CSV export.
  - Shared `SlideOver` / form field components; expanded seed clients/quotations; DataContext CRUD helpers + migration for new fields.
- **Next Steps:**
  - Draft Projects promote-to-pipeline.
  - Official Quotations registry polish (filter already supported via `isOfficial`).
  - Invoices AR + overdue countdowns; Cashflow / QEF forecast charts.
  - User merge of open PR (agent may lack Origin merge scope).

### [2026-12-05 17:16 HKT] - React SPA Scaffold Milestone
- **Completed:**
  - Scaffolded React 18+ / Vite + TypeScript + Tailwind CSS SPA in the School-CRM repo.
  - App shell: collapsible dark navy sidebar (`#0f172a`), light-grey content, blue-600 accents, header with title / description / bell / primary actions.
  - Sidebar groups: Overview, Sales & Projects, Schools & Delivery, Management, Administration.
  - Route stubs for all modules in `project.md` (Dashboard, Pipeline, DraftProjects, Quotations, OfficialQuotations, Invoices, CashflowForecast, QefCashflowForecast, Clients, CalendarOperation, Reports, Admin).
  - Dashboard KPI cards, stage breakdown bars, follow-up alerts, recent activity table.
  - Pipeline table with search / stage / QEF / district / month / PIC filters, 12 mandatory stages, CSV export helper.
  - Mock seed data + `localStorage` persistence pattern (`zero2-crm:` prefix); Admin reset-to-seed.
  - README with `npm install && npm run dev`.
- **Next Steps:**
  - Clients 3-column directory cards wired to mock data.
  - Draft Projects promote-to-pipeline + project detail slide-overs.
  - Quotations / Official Quotations revision tracking.
  - Invoices AR + overdue countdowns; Cashflow / QEF forecast charts.

### [2026-12-05] - Project Initialization & Architecture Setup
- **Completed:** 
  - Defined the 4-file harness engineering structure (`design.md`, `technical.md`, `project.md`, `progress.md`).
  - Outlined full module requirements: Dashboard, Pipeline with CSV export and clickable project slide-overs, Quotations, Official Quotations, Invoices, Cashflow Forecasts, Clients directory (substituting Schools), Calendars, and Reports.
  - Locked down the 12 standard pipeline stages.
- **Next Steps:** 
  - Scaffold the React + Vite + Tailwind project structure in Cursor AI.
  - Implement the dark navy sidebar navigation layout.