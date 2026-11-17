---
name: testcases-create
description: Proposes high-priority UI and HTTP API test cases for Twenty CRM.
---

# Twenty CRM Test Case Design

## When to use

Use this skill when I invoke `/testcases-create` or ask for test cases for Twenty CRM. If the feature or the test type (UI or API) is unclear, ask before drafting.

## Choose cases

- Review existing coverage. Propose up to three cases that fill meaningful gaps. If there are none, say so.
- Prioritize failures that cause data loss, produce incorrect results, block legitimate access, or expose data to unauthorized users. Briefly explain what failure each case would catch.

## Write cases

- Use existing cases of the same type for IDs, title shape, and where to place a case: `testcases.md` for UI and the existing API test case document for HTTP API.
- Write in English. Use `TC-XXX` for UI and `API-XXX` for API, followed by `Twenty CRM > area > behavior`. Include numbered `Steps to reproduce` and an observable `Expected result`. Add `Cleanup` when the case creates records. Add `Preconditions` only when the case cannot be run from the steps alone.
- Write in plain, simple English. Keep steps short and use one expectation per check. State each expected result once. Include only details needed to run the case or decide whether it passed. Put explanations of possible failures and details to verify locally in a short note outside the case.
- Make each case runnable on its own. If it creates QA records, specify which records to delete even if a check fails.
- For UI cases, use screen and control names verified in the project or interface. For API cases, use methods, paths, and fields from the workspace OpenAPI schema. Specify the expected HTTP status and what to verify. Never include API key values.
- Mark unconfirmed details as `Verify locally` in the note outside the case. If documented behavior differs from a local observation, record both.

Show the proposed cases in chat and wait for my review. Do not write test code or modify files while designing cases.
