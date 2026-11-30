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
| UI cases | `testcases/testcases.md` |
| API cases | `testcases/api-testcases.md` |
| UI tests | `tests/ui/tcNNN-short-name.test.js` |
| API tests | `tests/api/apiNNN-short-name.test.js` |
| UI components | `components/` |
| Browser and login | `lib/browser.js` |
| UI waits and actions | `lib/visible.js`, `lib/listActions.js` |
| QA data and payloads | `lib/testData.js` |
| REST clients | `lib/twentyApi.js` |
| UI cleanup | `lib/deleteQaRecords.js`, `tests/ui/tc999-cleanup.test.js` |
| Run report | `reports/report.md`, `reports/report.log` |
| Report scripts | `scripts/mochaReport.js`, `scripts/reportLib.js`, `scripts/pruneReport.js` |

Use the existing `.env` configuration. Never hardcode or log credentials, put real secrets in `.env.example`, or commit `.env`.

## Test behavior

- The test implements its written case.
- Assertions check the expected result using the correct record.
- The test can detect the relevant failure.
- Each test uses its own data and works independently of execution order.
- Cleanup covers created records even after a failed assertion. UI tests that create data delete it in `after()`. `tc999` is leftover-only. Untitled cleanup is campaigns only.
- Existing components and helpers are reused where suitable.
- Credentials stay out of code and logs.

Use Mocha, `selenium-webdriver`, and `assert/strict`. Get the shared driver with `getDriver()`. Keep interactions in page objects and assertions in the test. Check one behavior per `it`. Use `qaPerson()`, `qaCompany()`, or the relevant factory so `tc999` can find records by `QA_PREFIX`. Define new prefixes in `lib/testData.js` and verify that cleanup recognizes them. Use `/objects/messageCampaigns` for the campaign list and `/object/messageCampaign/{id}` for an individual campaign.

## UI locators

- Locators identify the intended record, field, or control.
- Searches are scoped to the relevant container, such as a field, record card, dialog, or open dropdown.
- Stable attributes, accessible names, or labels are used when available (`data-testid`, `aria-label`, roles).
- Broad text matches cannot select unrelated elements or make assertions pass using the wrong value. Do not use page-wide XPath such as `//*[normalize-space()='Stage']/following::span[...]` or `//*[normalize-space()=value]` when that can match a sidebar, kanban column, hidden node, or another record.
- Do not create Notes. There is no Notes product case. Never click the Notes tab (`[data-testid="tab-b1592b85-918b-4e31-afea-070bfd08669a"]`) or a page-wide `div[contenteditable="true"]` — that Tiptap editor is the note composer and creates Untitled notes. Scope create-form names to an ancestor of `[data-testid="record-creation-form-create-button"]`. Scope record titles to `[data-testid="top-bar-title"]`. Scope Stage to `[data-testid="record-fields-widget"] [id$="-stage"]` and pick select options with `button[data-dropdown-item]`. Scope company/relation picks to `[role="listbox"] [role="option"]`.

When the relevant HTML is available, use an exact selector. Otherwise describe what must be inspected and mark it `Verify locally`.

## UI waits and page state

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

## Review

Review only the tests selected by the user. If none are identified, ask. Read the relevant written cases, page objects, and helpers used by those tests. Apply the sections above to existing selectors as well as new ones.

Report issues that can cause incorrect results, unstable tests, or leftover data. Use plain English and put serious findings first.

For each finding, include:

- File and line.
- The problem and when it can occur.
- A specific suggested fix.

Mark details requiring a local check as `Verify locally`. State any verification limits.

After corrections, recheck the findings and the affected code. Finish when no actionable issues remain.

Show the review in chat. Do not edit files or run tests until the user asks.
