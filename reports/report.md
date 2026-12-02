# Report

Date: 2026-12-02 09:50:14 PST (America/Los_Angeles)
Twenty: `twentycrm/twenty:v2.58.0`
Node.js: v26.13.0
Chrome: Google Chrome 158.0.8127.108
Commit: `06b25a6f144af4112a2760b1b497976928c50099`

Uncommitted changes that can affect tests:
- `autotests/README.md`
- `autotests/mochaHooks.js`
- `autotests/ui/tc999-cleanup.test.js`
- `components/campaignsPage.js`
- `components/companiesPage.js`
- `components/opportunitiesPage.js`
- `components/peoplePage.js`
- `lib/createdRecords.js`
- `lib/deleteQaRecords.js`
- `lib/listActions.js`
- `lib/testData.js`
- `lib/twentyApi.js`
- `package.json`
- `testcases/00-docs/QA_Data_and_UI_Conventions.md`

Commands: `npm run test:ui`, `npm run test:api`.

Full Mocha output: [report.log](report.log). Secrets were stripped from the saved log.

## Results

| Suite | Passed | Failed | Pending | Duration |
|-------|--------|--------|---------|----------|
| UI (`npm run test:ui`) | 44 | 6 | 0 | 13m 22s |
| API (`npm run test:api`) | 15 | 0 | 0 | 1.8s |

## Failures

### UI initial run

| ID | Error | Cause |
|----|-------|-------|
| TC-023 | TC-023 step 4: select both people and open Merge — Wait timed out after 10075ms | Unknown |
| TC-024 | login step 1: Welcome screen with Continue not shown | Unknown |
| TC-027 | TC-027 step 11: TaskLink company not listed | Unknown |
| TC-029 | TC-029 step 1: dashboard company list visible — Waiting for element to be located By(xpath, //button[contains(.,'Next') or @aria-label='Next' or normalize-space()='Next']) | Unknown |
| TC-038 | TC-038 step 2: Create API key control not visible | Unknown |
| TC-044 | TC-044 step 4: Create Person in tab B | Unknown |

## Reruns

None.
