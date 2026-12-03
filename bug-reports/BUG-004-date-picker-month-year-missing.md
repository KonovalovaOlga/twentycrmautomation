# BUG-004 — Record details > Date picker > Month and year are missing

**Environment** — Twenty `twentycrm/twenty:v2.58.0`, dedicated local Docker workspace, Chrome 158 (headless UI run). Mocha HEAD `008679b` with uncommitted test-affecting files listed in that report.

**Preconditions** — A QA task has **Due Date** set to January 15, 2026. The QA user's interface language is English.

## Steps to reproduce

1. Open the QA record and click the date field.
2. Click the next-month arrow.

## Actual result

The Due Date calendar showed a time field (**04:00 AM**), weekday labels, a day grid with **15** selected, and **Clear**. It did not show **January 2026**. Step 2 was not reached.

![Due Date calendar with time, arrows, and day grid, and no month or year label](assets/BUG-004/date-picker-no-month-year.png)

[Mocha report — TC-051, step 1](https://github.com/KonovalovaOlga/twentycrmautomation/blob/008679b869e96a7ceda9075eebd1efa66ad2479e/reports/report.md)

## Expected result

The calendar header shows January 2026.

## Automation

- [TC-051 — Written case](../testcases/Web/Tasks/Tasks_Date_Picker.md#tc-051-record-details--date-picker--month-and-year-are-visible-when-browsing-months)
- [Automated test](../autotests/ui/tc051-date-picker-month-year.test.js)
