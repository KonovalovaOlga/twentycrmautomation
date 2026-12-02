# BUG-003 — Dashboards > Custom component > Company list widget is missing

**Environment** — Twenty `twentycrm/twenty:v2.58.0`, dedicated local Docker workspace, Chrome 158 (headless UI run). Commit `3d3506d` with uncommitted test-affecting files listed in the report.

**Preconditions** — A dashboard exists with a component that lists companies, supports **page size**, and **Next** pagination. The component is filtered or ordered to show only six QA companies in a fixed order (setup before the test).

## Steps to reproduce

1. Open **Dashboards** and open the dashboard with the test component.
2. Compare names on page 1 with the first five companies in your fixed order.
3. Click **Next**.
4. Compare page 2 with the sixth QA company.

## Actual result

Step 1 opened **QA Dashboard Pagination TC-029** with empty **Tab 1** and **Add widget**. There was no company list and no **Next**. Steps 2–4 were not reached.

![Empty dashboard tab showing Add widget instead of a company list](assets/BUG-003/dashboard-empty-add-widget.png)

[Mocha report — TC-029, step 1](https://github.com/KonovalovaOlga/twentycrmautomation/blob/main/reports/report.md)

## Expected result

The company list is visible on **page 1** (pagination control shows at least page **1**).

## Automation

- [TC-029 — Written case](../testcases/Web/Dashboards/Dashboards_Custom_Component.md#tc-029-dashboards--custom-component--second-page-shows-the-remaining-company)
- [Automated test](../autotests/ui/tc029-dashboard-pagination.test.js)
