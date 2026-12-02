# Report

Date: 2026-12-02 12:05:54 PST (America/Los_Angeles)
Twenty: `twentycrm/twenty:v2.58.0`
Node.js: v26.13.0
Chrome: Google Chrome 158.0.8127.108
Commit: `3d3506d326109f4c2742a36ecea357867a9de89c`

Uncommitted changes that can affect tests:
- `autotests/README.md`
- `autotests/mochaHooks.js`
- `autotests/ui/tc044-login-second-tab.test.js`
- `lib/browser.js`
- `lib/screenshots.js`
- `package.json`

Commands: `npm run test:ui`, `npm run test:api`.

Full Mocha output: [report.log](report.log). Secrets were stripped from the saved log.

## Results

| Suite | Passed | Failed | Pending | Duration |
|-------|--------|--------|---------|----------|
| UI (`npm run test:ui`) | 46 | 4 | 0 | 10m 27s |
| API (`npm run test:api`) | 15 | 0 | 0 | 1.1s |

## Failures

### UI initial run

| ID | Error | Triage status |
|----|-------|---------------|
| TC-023 | TC-023 step 4: select both people and open Merge — Wait timed out after 10090ms | Confirmed product defect · [BUG-001](../bug-reports/BUG-001-people-merge-panel-does-not-open.md) |
| TC-027 | TC-027 step 11: TaskLink company not listed | Confirmed product defect · [BUG-002](../bug-reports/BUG-002-task-linked-company-missing.md) |
| TC-029 | TC-029 step 1: dashboard company list visible — Waiting for element to be located By(xpath, //button[contains(.,'Next') or @aria-label='Next' or normalize-space()='Next']) | Confirmed product defect · [BUG-003](../bug-reports/BUG-003-dashboard-next-control-missing.md) |
| TC-038 | TC-038 step 2: Create API key control not visible | Needs investigation |

## Reruns

None.
