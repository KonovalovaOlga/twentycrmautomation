# BUG-003 — Dashboards > Custom component > Company list widget is missing

**Draft** — not confirmed as a product defect. The dashboard opened empty; this run does not show that a company list widget was saved before reopen.

**Environment** — Twenty `twentycrm/twenty:v2.58.0`, dedicated local Docker workspace, Chrome 158 (headless UI run). Mocha HEAD `5562219` with uncommitted test-affecting files listed in that report.

**Preconditions** — A prepared dashboard (not **My First Dashboard**) exists with a **saved** company list widget, **page size 5**, and six QA companies in a known order that match the widget filters (setup before the test).

## Steps to reproduce

1. Open **Dashboards** and open the dashboard with the test component.
2. Compare names on page 1 with the first five companies in your fixed order.
3. Click **Next**.
4. Compare page 2 with the sixth QA company.

## Actual result

The dashboard opened with an empty **Tab 1** and an **Add widget** button. There was no company list. Not confirmed from this run: whether the company list widget was saved before the dashboard was reopened. Steps 2–4 were not reached.

![Empty dashboard tab showing Add widget instead of a company list](assets/BUG-003/dashboard-empty-add-widget.png)

[Mocha report — TC-029, step 1](https://github.com/KonovalovaOlga/twentycrmautomation/blob/5562219f33fe4af26f9059bf3730658ac6fe555a/reports/report.md)

## Expected result

The company list widget is visible on **page 1**. **Next** is visible on that widget.

## Automation

- [TC-029 — Written case](../testcases/Web/Dashboards/Dashboards_Custom_Component.md#tc-029-dashboards--custom-component--second-page-shows-the-remaining-company)
- [Automated test](../autotests/ui/tc029-dashboard-pagination.test.js)
