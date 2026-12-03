# Defects found by automation

Product defects confirmed from the published Mocha run. Each completed report has one observable symptom. Permanent BUG-ID links live here, in `triage.json`, and in the bug files. Mocha evidence links point at `reports/report.md` in the commit that stored that run, not at `main`.

| ID | Location | Observed behavior | Related tests |
| --- | --- | --- | --- |
| [BUG-001](BUG-001-people-merge-panel-does-not-open.md) | People > Merge records | Two contacts selected, **Merge People** in Command Menu, merge panel does not open | [TC-023](../testcases/Web/People/People_Merge_and_Tasks.md#tc-023-people--after-a-merge-the-task-from-the-removed-contact-is-linked-to-the-surviving-contact) |
| [BUG-002](BUG-002-task-linked-company-missing.md) | Tasks > Task details | Linked company is missing after saving | [TC-027](../testcases/Web/Tasks/Tasks_Relations.md#tc-027-tasks--relations--task-shows-all-three-linked-records) |
| [BUG-003](BUG-003-dashboard-company-list-widget-missing.md) | Dashboards > Custom component | Prepared dashboard opens with empty **Tab 1** / **Add widget**; no company list | [TC-029](../testcases/Web/Dashboards/Dashboards_Custom_Component.md#tc-029-dashboards--custom-component--second-page-shows-the-remaining-company) |
| [BUG-004](BUG-004-date-picker-month-year-missing.md) | Record details > Date picker | Calendar shows time and day grid, not **January 2026** | [TC-051](../testcases/Web/Tasks/Tasks_Date_Picker.md#tc-051-record-details--date-picker--month-and-year-are-visible-when-browsing-months) |
| [BUG-005](BUG-005-company-default-country-missing.md) | Companies > Create company | Form shows **No country**; saved address is street only | [TC-052](../testcases/Web/Companies/Companies_Address.md#tc-052-companies--create-company--default-country-is-saved-when-only-a-street-is-entered) |

## Failure mapping

Match a Mocha failure with **both** the test ID and the recorded symptom. A matching test ID with a different error is `Needs investigation`. A confirmed product defect can still have an unknown root cause.

| Test ID | Known symptom | Triage status |
| --- | --- | --- |
| TC-023 | Merge panel did not open after clicking Merge People | Confirmed product defect · [BUG-001](BUG-001-people-merge-panel-does-not-open.md) |
| TC-023 | Timeout of 60000ms exceeded | Confirmed product defect · [BUG-001](BUG-001-people-merge-panel-does-not-open.md) |
| TC-027 | TaskLink company not listed | Confirmed product defect · [BUG-002](BUG-002-task-linked-company-missing.md) |
| TC-029 | Company list widget is missing | Confirmed product defect · [BUG-003](BUG-003-dashboard-company-list-widget-missing.md) |
| TC-051 | expected calendar header January 2026 | Confirmed product defect · [BUG-004](BUG-004-date-picker-month-year-missing.md) |
| TC-052 | expected Portugal on the form and after save | Confirmed product defect · [BUG-005](BUG-005-company-default-country-missing.md) |
| TC-038 | Create API key control not visible | Not a product defect |

This run's **TC-023** error was a 60-second Mocha timeout. The screenshot is the merge screen: two QA contacts selected, **Merge People** in Command Menu, no merge panel.

## Checked, not a product defect

**TC-038** — Signed in as **Admin**, **Settings → Developers → API**. The page shows the **API Keys** list and a **+ Create API key** control. It is an `<a href="/settings/developers/apis/new">` link, not a button. Quick Start is still valid: create the key from that control. The published Mocha failure was an autotest miss. The locator now matches `a` or `button`.

![Admin Developers API page with Create API key link](assets/TC-038/create-api-key-link.png)
