# Login Form — Edge cases

---

## Scope

Non-default but safe sign-in behaviors on the local Welcome flow (no SSO, no brute force).

---

### Out of Scope

Password change mid-session, maintenance mode, token refresh probes, session idle timeout (not configured for this workspace).

---

## Table of Contents

- [TC-042 Login Form > Uppercase email signs in successfully](#tc-042-login-form--uppercase-email-signs-in-successfully)
- [TC-043 Login Form > Password pasted from clipboard signs in successfully](#tc-043-login-form--password-pasted-from-clipboard-signs-in-successfully)
- [TC-044 Login Form > Second tab reuses active session on People](#tc-044-login-form--second-tab-reuses-active-session-on-people)
- [TC-045 Login Form > Email with leading and trailing spaces signs in successfully](#tc-045-login-form--email-with-leading-and-trailing-spaces-signs-in-successfully)

---

## TC-042 Login Form > Uppercase email signs in successfully

**Priority:** Medium
**Type:** UI / Functional
**Preconditions:** Fresh browser session (no cookies). `TWENTY_EMAIL` and `TWENTY_PASSWORD` are valid Admin credentials.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Open `BASE_URL/welcome`. | Welcome screen shows **Continue**. |
| 2 | Click **Continue** and enter `TWENTY_EMAIL` in **uppercase** (same local part and domain, all letters capitalized). | Password field is shown. |
| 3 | Enter `TWENTY_PASSWORD` and click **Sign in**. | URL leaves `/welcome`. |
| 4 | Open **People**. | **People** list loads; **Create Person** is visible. |

---

## TC-043 Login Form > Password pasted from clipboard signs in successfully

**Priority:** Medium
**Type:** UI / Functional
**Preconditions:** Fresh browser session. Clipboard contains `TWENTY_PASSWORD` (copy from a local secret store, not from repo or chat logs).

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | On `/welcome`, complete **Continue** and enter `TWENTY_EMAIL`. | Password field is shown. |
| 2 | Focus the password field; paste from clipboard (Ctrl+V / Cmd+V). | Field shows masked input (length matches pasted secret). |
| 3 | Click **Sign in**. | URL leaves `/welcome`. |
| 4 | Open **People**. | **People** list loads; **Create Person** is visible. |

---

## TC-044 Login Form > Second tab reuses active session on People

**Priority:** Medium
**Type:** UI / Functional
**Preconditions:** Signed in as `TWENTY_EMAIL` in **Tab A**; **Tab B** is a new tab in the same browser profile.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | In Tab A, open **People** and confirm **Create Person** is visible. | Session is active in Tab A. |
| 2 | In Tab B, open `BASE_URL/objects/people`. | **People** list loads without the Welcome screen. |
| 3 | In Tab B, check the URL. | URL does not contain `/welcome`. |
| 4 | In Tab B, confirm **Create Person** is visible. | Tab B can use the app without signing in again. |

---

## TC-045 Login Form > Email with leading and trailing spaces signs in successfully

**Priority:** Medium
**Type:** UI / Functional
**Preconditions:** Fresh browser session. `TWENTY_EMAIL` is valid.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | On `/welcome`, click **Continue**. | Email field is shown. |
| 2 | Enter one leading space, then `TWENTY_EMAIL`, then one trailing space. | Input is accepted. |
| 3 | Continue to password; enter `TWENTY_PASSWORD` and click **Sign in**. | URL leaves `/welcome`. |
| 4 | Open **People**. | **People** list loads; **Create Person** is visible. |