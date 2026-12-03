# Dashboards — Custom component

---

## Scope

Pagination on a **custom** dashboard component that lists companies with a configurable page size.

---

### Out of Scope

Seed dashboard **My First Dashboard** (TC-019, TC-020).

---

## Table of Contents

- [TC-029 Dashboards > Custom component > Second page shows the remaining company](#tc-029-dashboards--custom-component--second-page-shows-the-remaining-company)

---

## TC-029 Dashboards > Custom component > Second page shows the remaining company

**Priority:** Low
**Type:** UI / Functional
**Preconditions:** A prepared dashboard (not **My First Dashboard**) exists with a **saved** company list widget, **page size 5**, and six QA companies in a known order that match the widget filters (setup before the test).
**Test data:** Six companies via `qaCompany()` with distinct labels (e.g. `Page1` … `Page6`); save each `id`. Names and order come from that setup (or `TWENTY_DASHBOARD_PAGINATION_COMPANIES`).

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Open **Dashboards** and open the dashboard with the test component. | The company list widget is visible on **page 1**. **Next** is visible on that widget. |
| 2 | Compare names on page 1 with the first five companies in your fixed order. | **Exactly five** rows; names match the first five QA companies in that order (no sixth company on page 1). |
| 3 | Click **Next**. | Page **2** is active; the list refreshes to the second page (not an empty or duplicate page 1). |
| 4 | Compare page 2 with the sixth QA company. | **Exactly one** row: the sixth QA company in the fixed order (no extras from page 1). |

**Postconditions:** Pagination splits 6 records into 5 + 1.
