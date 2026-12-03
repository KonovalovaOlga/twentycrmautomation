# BUG-003 — Dashboards > Custom component > Company list widget is missing

**Environment** — Twenty `twentycrm/twenty:v2.58.0`, dedicated local Docker workspace, Chrome 158 (headless UI run). Mocha HEAD `008679b` with uncommitted test-affecting files listed in that report.

**Preconditions** — A prepared dashboard (not **My First Dashboard**) exists with a **saved** company list widget, **page size 5**, and six QA companies in a known order that match the widget filters (setup before the test).

## Steps to reproduce

1. Open **Dashboards** and open the dashboard with the test component.
2. Compare names on page 1 with the first five companies in your fixed order.
3. Click **Next**.
4. Compare page 2 with the sixth QA company.

## Actual result

**QA Dashboard Pagination TC-029** opened. **Tab 1** showed only **Add widget** / **Click to add your first widget**. There was no company list widget and no **Next**. Steps 2–4 were not reached.

![Dashboard Tab 1 with Add widget and no company list](assets/BUG-003/dashboard-empty-add-widget.png)

[Mocha report — TC-029, step 1](https://github.com/KonovalovaOlga/twentycrmautomation/blob/008679b869e96a7ceda9075eebd1efa66ad2479e/reports/report.md)

## Expected result

The company list widget is visible on **page 1**. **Next** is visible on that widget.

## Automation

- [TC-029 — Written case](../testcases/Web/Dashboards/Dashboards_Custom_Component.md#tc-029-dashboards--custom-component--second-page-shows-the-remaining-company)
- [Automated test](../autotests/ui/tc029-dashboard-pagination.test.js)
