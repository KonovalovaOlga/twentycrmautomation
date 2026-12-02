# BUG-004 — Settings > Developers API > Create API key is not shown for Admin

**Environment** — Twenty `twentycrm/twenty:v2.58.0`, dedicated local Docker workspace, Chrome 158 (headless UI run).
**Preconditions** — Signed in as **Admin**. In the same 2 December 2026 run, TC-037 passed: the **API** settings section opened.

## Steps to reproduce

1. Sign in as **Admin**.
2. Open **Settings** → **Developers** → **API**.
3. Look for **Create API key** (or **+ API key**).

## Actual result

The **Create API key** control was not visible on the Developers API page. Mocha recorded:

`TC-038 step 2: Create API key control not visible`

- [01 — Mocha failure for TC-038 step 2](../reports/report.md)

## Expected result

**Create API key** (or **+ API key**) is visible and enabled on the API keys page.

## Automation

- [TC-038 — Written case](../testcases/Web/User_Roles/Admin_Settings_Access.md#tc-038-user-roles--admin-sees-create-api-key-on-developers-api)
- [Automated test](../autotests/ui/tc038-admin-create-api-key.test.js)
- [Run report](../reports/report.md) — 2026-12-02 09:50 PST, commit `06b25a6` with uncommitted test-affecting files listed in the report, failing step 2.
