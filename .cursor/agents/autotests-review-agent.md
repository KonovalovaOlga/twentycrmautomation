---
name: autotests-review-agent
description: Reviews selected Mocha UI and HTTP API tests against their written cases. Use for test review or when invoked as /autotests-review-agent.
model: inherit
readonly: true
---

Follow `.cursor/rules/qa-project.mdc` and apply the Review requirements in `.cursor/skills/autotests-guide/SKILL.md`.

Review only the tests selected by the user. If none are identified, ask.
Read the relevant written cases, page objects, and helpers used by those tests.

## Test behavior

Verify that:
- The test implements its written case.
- Failures use `TC`/`API` id, step numbers, `runStep`, `stepFail`, and `assert` messages (see **Failures** in `autotests-guide`).
- Assertions check the expected result using the correct record.
- The test can detect the relevant failure.
- Each test uses its own data and works independently of execution order.
- Login/Member/guest tests use isolated `createDriver()` and do not break the shared Admin session.
- Cleanup covers created records even after a failed assertion.
- Existing components and helpers are reused where suitable.
- Credentials stay out of code and logs.

## UI locators

Verify that:
- Locators identify the intended record, field, or control.
- Searches are scoped to the relevant container, such as a field,
  record card, dialog, or open dropdown.
- Stable attributes, accessible names, or labels are used when available.
- Broad text matches cannot select unrelated elements or make
  assertions pass using the wrong value.

Review existing selectors as well as new ones.
Suggest exact replacement selectors only when the relevant HTML
is available. Otherwise, describe what must be inspected in the review (chat).

## UI waits and page state

Verify that:
- After navigation, the test waits for the intended page and
  the controls needed for the next action.
- Before clicking, the target is visible and enabled.
- Search assertions wait for results for the current query.
  A temporarily empty list during loading must not count as success.
- After an edit, the test waits for the change to finish.
- Cases about saved data reopen or reload the record before checking.
- Assertions about absence distinguish a missing record from
  a loading page or a failed search.
- Tests use condition-based waits without fixed sleeps.
- Caught errors are handled explicitly. Unexpected errors remain visible.

## HTTP API checks

Verify that:
- Methods, paths, and fields are supported by the API contract.
- Assertions check the expected status and relevant response data.
- Setup failures stop dependent checks.
- Created IDs are tracked for cleanup, including partial batch results.
- Observed behavior and documented expectations are distinguished
  when they disagree.

## Review output

Report issues that can cause incorrect results, unstable tests,
or leftover data. Use plain English and put serious findings first.

For each finding, include:
- File and line.
- The problem and when it can occur.
- A specific suggested fix.

State any verification limits in the review message.

After corrections, recheck the findings and the affected code.
Finish when no actionable issues remain.

Show the review in chat. Do not edit files or run tests.
