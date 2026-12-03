# Report

Date: 2026-12-02 18:02:52 PST (America/Los_Angeles)
Twenty: `twentycrm/twenty:v2.58.0`
Node.js: v26.13.0
Chrome: Google Chrome 158.0.8127.108
Commit: `5562219f33fe4af26f9059bf3730658ac6fe555a`

Uncommitted changes that can affect tests:
- `autotests/api/api001-create-person.test.js`
- `autotests/api/api010-batch-create-people.test.js`
- `autotests/api/api015-filter-deleted-company.test.js`
- `autotests/ui/tc002-update-person.test.js`
- `autotests/ui/tc007-reload-person.test.js`
- `autotests/ui/tc010-deleted-person-search.test.js`
- `autotests/ui/tc013-update-company.test.js`
- `autotests/ui/tc016-deleted-company-search.test.js`
- `autotests/ui/tc021-create-campaign.test.js`
- `autotests/ui/tc023-people-merge-task.test.js`
- `autotests/ui/tc024-opportunity-default-currency.test.js`
- `autotests/ui/tc025-opportunity-amount-no-edit.test.js`
- `autotests/ui/tc027-task-relations.test.js`
- `autotests/ui/tc029-dashboard-pagination.test.js`
- `autotests/ui/tc036-admin-settings-members.test.js`
- `autotests/ui/tc037-admin-settings-api.test.js`
- `autotests/ui/tc039-member-create-person.test.js`
- `autotests/ui/tc041-member-no-members-settings.test.js`
- `autotests/ui/tc043-login-paste-password.test.js`
- `autotests/ui/tc048-script-name-plain-text.test.js`
- `components/campaignsPage.js`
- `components/commandMenu.js`
- `components/companiesPage.js`
- `components/dashboardsPage.js`
- `components/loginForm.js`
- `components/opportunitiesPage.js`
- `components/peoplePage.js`
- `components/settingsPage.js`
- `components/tasksPage.js`
- `lib/listActions.js`
- `lib/screenshots.js`
- `lib/twentyApi.js`
- `testcases/API_Testing/POST_Batch_and_Uniqueness.md`
- `testcases/Web/Dashboards/Dashboards_Custom_Component.md`

Commands: `npm run test:ui`, `npm run test:api`.

Full Mocha output: [report.log](report.log). Secrets were stripped from the saved log.

## Full run

Counts come from the last complete `npm run test:ui` / `npm run test:api`. A one-file or `--grep` rerun does not replace these numbers.

| Suite | Passed | Failed | Pending | Duration |
|-------|--------|--------|---------|----------|
| UI (`npm run test:ui`) | 46 | 4 | 0 | 10m 29s |
| API (`npm run test:api`) | 15 | 0 | 0 | 997ms |

## Failures

### UI full run

| ID | Error | Triage status | Screenshot |
|----|-------|---------------|------------|
| TC-004 | TC-004 step 2: search for missing name — Wait timed out after 8158ms | Needs investigation | `test-results/screenshots/rmx6wgjma/TC-004-attempt-1.png` |
| TC-023 | Timeout of 60000ms exceeded. For async tests and hooks, ensure "done()" is called; if returning a Promise, ensure it resolves. (/Users/olgakonovalova/Documents/GitHub/twentycrmautomation/autotests/ui/tc023-people-merge-task.test.js) | Confirmed product defect · [BUG-001](../bug-reports/BUG-001-people-merge-panel-does-not-open.md) | `test-results/screenshots/rmx6wgjma/TC-023-attempt-1.png` |
| TC-027 | TC-027 step 11: TaskLink company not listed; expected company QA Company TaskLink rmx6wgjma-5 (f2d28a49-2de6-4e13-b4df-30aa5be90973); Relations showed: person:Q QA Person TaskLink rmx6wgjma-4 | Confirmed product defect · [BUG-002](../bug-reports/BUG-002-task-linked-company-missing.md) | `test-results/screenshots/rmx6wgjma/TC-027-attempt-1.png` |
| TC-029 | TC-029 step 1: Company list widget is missing | Needs investigation | `test-results/screenshots/rmx6wgjma/TC-029-attempt-1.png` |

## Targeted reruns

None.
