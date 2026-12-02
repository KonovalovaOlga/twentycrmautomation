# BUG-005 — People > Second tab > Create Person is missing while the URL is not Welcome

**Environment** — Twenty `twentycrm/twenty:v2.58.0`, dedicated local Docker workspace, Chrome 158 (headless UI run).
**Preconditions** — Signed in as the Admin QA user in Tab A. Tab B is a new tab in the same browser profile.

## Steps to reproduce

1. In Tab A, open **People** and confirm **Create Person** is visible.
2. In Tab B, open `/objects/people`.
3. Check that the Tab B URL does not contain `/welcome`.
4. Look for **Create Person** in Tab B.

## Actual result

Tab A had **Create Person**. Tab B was not on `/welcome`, but **Create Person** was not available there. Mocha recorded:

`TC-044 step 4: Create Person in tab B`

The run log does not record what Tab B showed instead of **Create Person**.

- [01 — Mocha failure for TC-044 step 4](../reports/report.md)

## Expected result

Tab B loads the **People** list and shows **Create Person** without signing in again.

## Automation

- [TC-044 — Written case](../testcases/Web/Login_Form/Login_Edge_Cases.md#tc-044-login-form--second-tab-reuses-active-session-on-people)
- [Automated test](../autotests/ui/tc044-login-second-tab.test.js)
- [Run report](../reports/report.md) — 2026-12-02 09:50 PST, commit `06b25a6` with uncommitted test-affecting files listed in the report, failing step 4.
