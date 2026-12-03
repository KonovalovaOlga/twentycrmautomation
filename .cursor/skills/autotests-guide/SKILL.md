---
name: autotests-guide
description: Writes, updates, and reviews Mocha UI and HTTP API tests for Twenty CRM. Use when automating an approved test case, fixing an existing test, or reviewing test changes.
---

# Twenty CRM Automated Tests

## Select the task

Run only the requested task.

- **Automate.** Use an approved test case. If it is missing, ask the user to provide or confirm it before writing code.
- **Fix.** Preserve the behavior the existing test is intended to verify.
- **Review.** Compare the test with its case. Report findings with file and line references, explain their impact, and wait for approval before editing.

Before writing or fixing a test, read an existing test of the same type. Follow its naming, structure, and assertion style. Reuse existing page objects, components, and helpers when they support the scenario. Add a new one only when existing code cannot support the behavior under test.

After editing, report the test command and state that the tests have not been run. Run tests when the user requests a run, including when that request was part of the original task. Report the result or explain why the tests could not run. Use `npm run test:ui` or `npm run test:api` as appropriate. Those commands write `reports/report.md` and `reports/report.log`.

## Repository layout

| Purpose | Path |
|---|---|
| UI cases | `testcases/Web/` |
| API cases | `testcases/API_Testing/` |
| UI tests | `autotests/ui/tcNNN-short-name.test.js` (flat; see `autotests/README.md`) |
| API tests | `autotests/api/apiNNN-short-name.test.js` |
| UI components | `components/` |
| Browser and login | `lib/browser.js` |
| UI waits and actions | `lib/visible.js`, `lib/listActions.js` |
| QA data and payloads | `lib/testData.js` |
| REST clients | `lib/twentyApi.js` (`peopleApi`, `companiesApi`, `opportunitiesApi`, `tasksApi`, `createTaskTarget`) |
| Step errors | `lib/stepFail.js` (`stepFail`, `runStep`, `requireRecord`) |
| UI cleanup | `lib/createdRecords.js`, `lib/deleteQaRecords.js` (leftover sweep in `autotests/mochaHooks.js`) |
| Failed UI screenshots | `lib/screenshots.js` → `test-results/screenshots/<run-id>/` (gitignored) |
| Run report | `reports/report.md`, `reports/report.log` |
| Report scripts | `scripts/mochaReport.js`, `scripts/reportLib.js`, `scripts/pruneReport.js` |

Use the existing `.env` configuration. Admin: `TWENTY_EMAIL` / `TWENTY_PASSWORD`. Member role cases: `TWENTY_MEMBER_EMAIL` / `TWENTY_MEMBER_PASSWORD` (skip test in `before` if missing). Optional: `TWENTY_METADATA_FIELD_ID` (TC-028), `TWENTY_DASHBOARD_PAGINATION_URL` (TC-029), `TWENTY_CUSTOM_OBJECT_PATH` / `TWENTY_CUSTOM_OBJECT_RECORD_NAME` / `TWENTY_CUSTOM_OBJECT_TASK_FIELD` (TC-053, QA Projects / Next Steps). UI Chrome is headless unless `HEADLESS=0`. Never hardcode or log credentials, put real secrets in `.env.example`, or commit `.env`.

## Test behavior

- The test implements its written case.
- Assertions check the expected result using the correct record.
- The test can detect the relevant failure.
- Each test uses its own data and works independently of execution order.
- Cleanup covers created records even after a failed assertion. Tests delete by id in `after()`. Leftover records from this Mocha process are removed in `mochaHooks` by tracked id, then by `getQaRunId()`. That sweep is not a product case.
- Existing components and helpers are reused where suitable.
- Credentials stay out of code and logs.

Use Mocha, `selenium-webdriver`, and `assert/strict`. Get the shared driver with `getDriver()` for CRM object tests. After a failed shared-session UI test, the next `getDriver()` starts a new signed-in Chrome instead of recovering Welcome on the broken window. Use `createDriver()` + `quitDriver()` when the case needs a **fresh session**, **failed login**, **Member user**, or **guest** — do not call `getDriver()` there (examples: TC-030–035, 039–041, 042–045, 047). Tests that need a fresh browser must leave the shared Admin session intact.

Page objects: `PeoplePage`, `CompaniesPage`, `OpportunitiesPage`, `CampaignsPage`, `DashboardsPage`, `LoginForm`, `CommandMenu`, `SidebarNav`, `SettingsPage`, `TasksPage`. Login flows: `signInThroughWelcome(caseId, email, password)`, `welcomeToPasswordStep`, `assertSignInBlocked`.

**Failures (aligned with manual case steps):**

- `const TC = 'TC-NNN'` (or `API-NNN`) at the top of the file.
- Wrap actions in `runStep(TC, n, 'detail', async () => …)` so Selenium timeouts become `TC-NNN step n: …`.
- Use **`assert`** with message `` `${TC} step n: …` `` for expected vs actual.
- Use **`stepFail(TC, n, msg)`** or **`requireRecord(TC, n, record)`** when the step cannot continue (no id, wrong auth state).
- One `it` per case is fine; step numbers should match the written case where practical.

Check one behavior per `it`. Use `qaPerson()`, `qaCompany()`, or the relevant factory so names include this run's `getQaRunId()`. Define new prefixes in `lib/testData.js` and verify leftover cleanup can find them by id or run label. Use `/objects/messageCampaigns` for the campaign list and `/object/messageCampaign/{id}` for an individual campaign.

Skip a scenario only when a required, documented environment prerequisite is missing or when the scenario is explicitly tracked as pending implementation. For TC-039–TC-041, skip in `before()` if `TWENTY_MEMBER_EMAIL` or `TWENTY_MEMBER_PASSWORD` is missing. Use a Mocha-compatible mechanism and make the reason visible in the run output. When the prerequisites are present, unexpected product behavior, failed setup, and failed assertions must surface as failures.

**TC-025–TC-029** assert correct product behavior and should **fail** when the app is wrong. **TC-028** uses `lib/metadataApi.js` + `TWENTY_METADATA_FIELD_ID`; **TC-029** uses `TWENTY_DASHBOARD_PAGINATION_URL` and dashboard widget setup from the case.

## UI locators

- Locators identify the intended record, field, or control.
- Searches are scoped to the relevant container, such as a field, record card, dialog, or open dropdown.
- Stable attributes, accessible names, or labels are used when available (`data-testid`, `aria-label`, roles).
- Broad text matches cannot select unrelated elements or make assertions pass using the wrong value. Do not use page-wide XPath such as `//*[normalize-space()='Stage']/following::span[...]` or `//*[normalize-space()=value]` when that can match a sidebar, kanban column, hidden node, or another record.
- Do not create Notes. There is no Notes product case. Never click the Notes tab (`[data-testid="tab-b1592b85-918b-4e31-afea-070bfd08669a"]`) or a page-wide `div[contenteditable="true"]` — that Tiptap editor is the note composer and creates Untitled notes. Scope create-form names to an ancestor of `[data-testid="record-creation-form-create-button"]`. Scope record titles to `[data-testid="top-bar-title"]`. Scope Stage to `[data-testid="record-fields-widget"] [id$="-stage"]` and pick select options with `button[data-dropdown-item]`. Scope company/relation picks to `[role="listbox"] [role="option"]`.

When the relevant HTML is available, use an exact selector. If the DOM is unknown, inspect locally first, then implement the selector; do not add `Verify locally` to written cases.

## UI waits and page state

- On `/welcome`, after **Sign in**, Twenty may redirect asynchronously — wait until the URL is no longer `/welcome` (or for **Create Person**) before treating login as failed.
- After navigation, wait for the intended page and the controls needed for the next action.
- Before clicking, the target is visible and enabled. Use helpers such as `firstVisible` and `clickVisible`. Do not use `sleep`.
- Search assertions wait for results for the current query. A temporarily empty list during loading must not count as success. Empty search succeeds after the list is confirmed empty, not after waiting the full timeout for a hit.
- After an edit, wait for the change to finish.
- Cases about saved data reopen or reload the record before checking.
- Assertions about absence distinguish a missing record from a loading page or a failed search.
- Caught errors are handled explicitly. Unexpected errors remain visible.

## HTTP API tests

- Use the existing REST clients in `lib/twentyApi.js`. Build person payloads with `personApiBody(qaPerson())`.
- Methods, paths, and fields are supported by the API contract (workspace OpenAPI at `/rest/open-api/core` or an existing test).
- Assertions check the expected status and relevant response data. The local suite expects `201` for create, `403` for a missing authorization header, and `401` for an invalid bearer token. Use `apiRequest({ auth: false })` or `apiKey: 'not-a-real-key'` for the corresponding auth tests.
- Setup failures stop dependent checks.
- Created IDs are tracked for cleanup, including partial batch results. Delete them in `after`, even if an assertion fails. For a people batch, collect the IDs from `data.createPeople`.
- Observed behavior and documented expectations are distinguished when they disagree.
- Same step/`assert`/`stepFail` rules as UI (`lib/stepFail.js`).

## Review

Review only the tests selected by the user. If none are identified, ask. Read the relevant written cases, page objects, and helpers used by those tests. Apply the sections above to existing selectors as well as new ones. When the relevant HTML is unavailable during review, describe what to inspect before suggesting an exact replacement selector.

For each Expected Result in the written case, identify the assertion or helper that verifies it. Read the helper when it performs the check. Report a mismatch if the check is missing, verifies less than the case requires, or can pass using the wrong record, UI element, or response.

Report issues that can cause incorrect results, unstable tests, or leftover data. Use plain English and put serious findings first.

For each finding, include:

- File and line.
- The problem and when it can occur.
- A specific suggested fix.

State any verification limits in the review comment (chat), not in case markdown.

After corrections, recheck the findings and the affected code. Finish when no actionable issues remain.

Show the review in chat. Do not edit files or run tests until the user asks.
