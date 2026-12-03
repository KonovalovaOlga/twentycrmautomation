# Report

Date: 2026-12-02 20:34:02 PST (America/Los_Angeles)
Twenty: `twentycrm/twenty:v2.58.0`
Node.js: v26.13.0
Chrome: Google Chrome 158.0.8127.108
Commit: `008679b869e96a7ceda9075eebd1efa66ad2479e`

Uncommitted changes that can affect tests:
- `autotests/ui/tc051-date-picker-month-year.test.js`
- `autotests/ui/tc052-company-default-country.test.js`
- `autotests/ui/tc053-custom-object-add-new-task.test.js`
- `components/companiesPage.js`
- `components/customObjectsPage.js`
- `components/tasksPage.js`
- `lib/metadataApi.js`
- `lib/testData.js`
- `testcases/00-docs/QA_Data_and_UI_Conventions.md`
- `testcases/README.md`
- `testcases/Web/Companies/Companies_Address.md`
- `testcases/Web/Custom_Objects/`
- `testcases/Web/README.md`
- `testcases/Web/Tasks/README.md`
- `testcases/Web/Tasks/Tasks_Date_Picker.md`

Commands: `npm run test:ui`, `npm run test:api`.

Full Mocha output: [report.log](report.log). Secrets were stripped from the saved log.

## Full run

Counts come from the last complete `npm run test:ui` / `npm run test:api`. A one-file or `--grep` rerun does not replace these numbers.

| Suite | Passed | Failed | Pending | Duration |
|-------|--------|--------|---------|----------|
| UI (`npm run test:ui`) | 48 | 5 | 0 | 11m 4s |
| API (`npm run test:api`) | 15 | 0 | 0 | 857ms |

## Failures

### UI full run

| ID | Error | Triage status | Screenshot |
|----|-------|---------------|------------|
| TC-023 | Timeout of 60000ms exceeded. For async tests and hooks, ensure "done()" is called; if returning a Promise, ensure it resolves. (/Users/olgakonovalova/Documents/GitHub/twentycrmautomation/autotests/ui/tc023-people-merge-task.test.js) | Confirmed product defect · [BUG-001](../bug-reports/BUG-001-people-merge-panel-does-not-open.md) | `test-results/screenshots/rmx71u76s/TC-023-attempt-1.png` |
| TC-027 | TC-027 step 11: TaskLink company not listed; expected company QA Company TaskLink rmx71u76s-5 (bd40e8c9-eed9-4da7-a0f1-6f303f259bdb); Relations showed: person:Q QA Person TaskLink rmx71u76s-4 | Confirmed product defect · [BUG-002](../bug-reports/BUG-002-task-linked-company-missing.md) | `test-results/screenshots/rmx71u76s/TC-027-attempt-1.png` |
| TC-029 | TC-029 step 1: Company list widget is missing | Confirmed product defect · [BUG-003](../bug-reports/BUG-003-dashboard-company-list-widget-missing.md) | `test-results/screenshots/rmx71u76s/TC-029-attempt-1.png` |
| TC-051 | TC-051 step 1: expected calendar header January 2026, calendar showed: Sunday Su Monday Mo Tuesday Tu Wednesday We Thursday Th Friday Fr Saturday Sa 28293031123 45678910 11121314151617 18192021222324 25262728293031 Clear | Confirmed product defect · [BUG-004](../bug-reports/BUG-004-date-picker-month-year-missing.md) | `test-results/screenshots/rmx71u76s/TC-051-attempt-1.png` |
| TC-052 | TC-052 step 1: expected Portugal on the form and after save; form showed "Country No country"; saved address showed "10 Test Street" | Confirmed product defect · [BUG-005](../bug-reports/BUG-005-company-default-country-missing.md) | `test-results/screenshots/rmx71u76s/TC-052-attempt-1.png` |

## Targeted reruns

None.
