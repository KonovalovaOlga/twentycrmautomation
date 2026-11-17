---
name: autotests-create
description: Writes, updates, and reviews Mocha UI and HTTP API tests for Twenty CRM. Use when automating an approved test case, fixing an existing test, or reviewing test changes.
---

# Twenty CRM Automated Tests

## Select the task

Run only the requested task.

- **Automate.** Use an approved test case. If it is missing, ask the user to provide or confirm it before writing code.
- **Fix.** Preserve the behavior the existing test is intended to verify.
- **Review.** Compare the test with its case. Report findings with file and line references, explain their impact, and wait for approval before editing.

Before writing or fixing a test, read an existing test of the same type. Follow its naming, structure, and assertion style. Reuse existing page objects, components, and helpers when they support the scenario. Add a new one only when existing code cannot support the behavior under test.

After editing, run `npm run test:ui` or `npm run test:api` as appropriate and report the result. If the suite cannot run, explain why.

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

Use the existing `.env` configuration. Never hardcode or log credentials, put real secrets in `.env.example`, or commit `.env`.

## UI tests

- Use Mocha, `selenium-webdriver`, and `assert/strict`. Get the shared driver with `getDriver()`.
- Keep interactions in page objects and assertions in the test. Use verified routes and selectors. Wait for UI conditions with helpers such as `firstVisible` and `clickVisible`. Do not use `sleep`.
- Check one behavior per `it`. Give each test its own data and keep it independent of test order.
- Use `qaPerson()`, `qaCompany()`, or the relevant factory so `tc999` can find records by `QA_PREFIX`. Define new prefixes in `lib/testData.js` and verify that cleanup recognizes them.
- Use `/objects/messageCampaigns` for the campaign list and `/object/messageCampaign/{id}` for an individual campaign.

## HTTP API tests

- Use the existing REST clients in `lib/twentyApi.js`. Build person payloads with `personApiBody(qaPerson())`. Verify methods, paths, and fields against workspace OpenAPI (`/rest/open-api/core`) or an existing test.
- Assert the HTTP status and the relevant response fields or stored data. The local suite expects `201` for create, `403` for a missing authorization header, and `401` for an invalid bearer token. Use `apiRequest({ auth: false })` or `apiKey: 'not-a-real-key'` for the corresponding auth tests.
- Track created IDs and delete them in `after`, even if an assertion fails. For a people batch, collect the IDs from `data.createPeople`.

## Review checklist

- Do the assertions catch the failure described in the case?
- Does the test reuse suitable components and helpers?
- Are routes, selectors, and REST fields verified?
- Does the UI wait for conditions without fixed sleeps?
- Can the test run independently of other tests?
- Does cleanup cover the records created, including after a failed assertion?
- Are credentials kept out of code, logs, and committed files?
