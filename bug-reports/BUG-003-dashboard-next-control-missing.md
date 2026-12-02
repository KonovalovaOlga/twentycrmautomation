# BUG-003 — Dashboards > Company list widget > Next page control is missing

**Environment** — Twenty `twentycrm/twenty:v2.58.0`, dedicated local Docker workspace, Chrome 158 (headless UI run).
**Preconditions** — A dashboard other than **My First Dashboard** has a company list widget with **page size 5** and enough companies to paginate (six QA companies). `TWENTY_DASHBOARD_PAGINATION_URL` points at that dashboard. The 2 December 2026 run did not skip TC-029, so this URL was set.

## Steps to reproduce

1. Open **Dashboards** and open the prepared dashboard (the path in `TWENTY_DASHBOARD_PAGINATION_URL`).
2. Look at the company list widget for a **Next** control.

## Actual result

**Next** was not found after opening the dashboard. Mocha recorded:

`TC-029 step 1: dashboard company list visible — Waiting for element to be located By(xpath, //button[contains(.,'Next') or @aria-label='Next' or normalize-space()='Next']) Wait timed out after 20076ms`

Page 1 / page 2 row counts were not checked because **Next** never appeared.

- [01 — Mocha failure for TC-029 step 1](../reports/report.md)

## Expected result

The company list shows **Next**. Page 1 has five companies and page 2 has the remaining one.

## Automation

- [TC-029 — Written case](../testcases/Web/Dashboards/Dashboards_Custom_Component.md#tc-029-dashboards--custom-component--second-page-shows-the-remaining-company)
- [Automated test](../autotests/ui/tc029-dashboard-pagination.test.js)
- [Run report](../reports/report.md) — 2026-12-02 09:50 PST, commit `06b25a6` with uncommitted test-affecting files listed in the report, failing step 1.
