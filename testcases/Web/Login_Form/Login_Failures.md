# Login Form — Failed sign in

---

## Scope

Invalid credentials and missing password on the Welcome sign-in flow.

---

### Out of Scope

Brute-force lockout, expired-password policy, account-locked state (not configured on local QA workspace).

---

## Table of Contents

- [TC-033 Login Form > Wrong password blocks sign in](#tc-033-login-form--wrong-password-blocks-sign-in)
- [TC-034 Login Form > Unknown email blocks sign in](#tc-034-login-form--unknown-email-blocks-sign-in)
- [TC-035 Login Form > Empty password blocks sign in](#tc-035-login-form--empty-password-blocks-sign-in)

---

## TC-033 Login Form > Wrong password blocks sign in

**Priority:** High
**Type:** UI / Functional
**Preconditions:** `TWENTY_EMAIL` exists; password `wrong-password-not-in-env` is not the real password.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | On `/welcome`, complete **Continue** and enter `TWENTY_EMAIL`. | Password field is shown. |
| 2 | Enter `wrong-password-not-in-env` and click **Sign in**. | Sign-in does not complete. |
| 3 | Check navigation. | URL still contains `/welcome` or the sign-in step; **People** / **Create Person** is not available. |

---

## TC-034 Login Form > Unknown email blocks sign in

**Priority:** Medium
**Type:** UI / Functional
**Preconditions:** Email `qa.unknown.signin@example.com` is not a workspace member.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | On `/welcome`, click **Continue** and enter `qa.unknown.signin@example.com`. | Email is accepted on the form. |
| 2 | Enter any password and click **Sign in**. | User is not signed in. |
| 3 | Open **People** without a successful sign-in. | Welcome or sign-in is shown; **Create Person** is not available. |

---

## TC-035 Login Form > Empty password blocks sign in

**Priority:** Medium
**Type:** UI / Functional
**Preconditions:** Fresh guest session on `/welcome`.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Complete **Continue** and enter `TWENTY_EMAIL`. | Password field is shown. |
| 2 | Leave password empty and click **Sign in**. | Sign-in does not complete (button disabled or validation error). |
| 3 | Check navigation. | User is not on **People**; **Create Person** is not available. |