# Login Form — Sign in

---

## Scope

Welcome flow: **Continue** → email → password → **Sign in**, session, sign out.

---

### Out of Scope

SSO, magic link, mobile app, biometric, QR login (not on local Docker stack).

---

## Table of Contents

- [TC-030 Login Form > Valid credentials open People](#tc-030-login-form--valid-credentials-open-people)
- [TC-031 Login Form > Session remains after reload on People](#tc-031-login-form--session-remains-after-reload-on-people)
- [TC-032 Login Form > Sign out returns to Welcome](#tc-032-login-form--sign-out-returns-to-welcome)

---

## TC-030 Login Form > Valid credentials open People

**Priority:** High
**Type:** UI / Functional
**Preconditions:** Twenty is running at `BASE_URL`. `TWENTY_EMAIL` and `TWENTY_PASSWORD` in `.env` match a workspace user (Admin in this project).

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Open `BASE_URL/welcome` in a fresh browser session (no cookies). | Welcome screen is shown with **Continue**. |
| 2 | Click **Continue**. | Email field is shown. |
| 3 | Enter `TWENTY_EMAIL` and click **Continue**. | Password field is shown. |
| 4 | Enter `TWENTY_PASSWORD` and click **Sign in**. | URL leaves `/welcome`. |
| 5 | Open **People**. | **People** list loads; **Create Person** is visible. |

---

## TC-031 Login Form > Session remains after reload on People

**Priority:** Medium
**Type:** UI / Functional
**Preconditions:** Signed in as `TWENTY_EMAIL` (Admin).

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Open **People** while signed in. | **People** list loads; **Create Person** is visible. |
| 2 | Reload the page. | **People** list loads again without the Welcome screen. |
| 3 | Check the URL. | URL does not contain `/welcome`. |

---

## TC-032 Login Form > Sign out returns to Welcome

**Priority:** Medium
**Type:** UI / Functional
**Preconditions:** Signed in as `TWENTY_EMAIL`.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Open the user / workspace menu (profile control in the app chrome). | Account menu opens. |
| 2 | Choose **Sign out** (or equivalent logout action). | User is logged out. |
| 3 | Check the browser URL. | URL is `/welcome` or shows the Welcome **Continue** screen. |
| 4 | Try to open **People** without signing in again. | Welcome or sign-in flow is shown; **Create Person** is not available. |