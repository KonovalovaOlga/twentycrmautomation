# User Roles — Member access

---

## Scope

Workspace **Member** can use CRM objects but not admin-only Settings areas (aligned with [eGoOki QA-Portfolio](https://github.com/eGoOki/QA-Portfolio/tree/main/Test_Cases/Web/User_Roles) **User_Access** scenarios, adapted to Twenty).

---

### Out of Scope

Custom roles, billing, workspace deletion.

---

## Table of Contents

- [TC-039 User Roles > Member opens People and creates a person](#tc-039-user-roles--member-opens-people-and-creates-a-person)
- [TC-040 User Roles > Member cannot open Settings Developers API](#tc-040-user-roles--member-cannot-open-settings-developers-api)
- [TC-041 User Roles > Member cannot open Settings Members](#tc-041-user-roles--member-cannot-open-settings-members)

---

## TC-039 User Roles > Member opens People and creates a person

**Priority:** High
**Type:** UI / Functional
**Preconditions:** `TWENTY_MEMBER_EMAIL` and `TWENTY_MEMBER_PASSWORD` in `.env`; user has workspace role **Member**. Signed in as Member (not Admin).

**Test data:** `qaPerson({ label: 'MemberCreate' })` — use `fullName` and `email`.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Sign in with `TWENTY_MEMBER_EMAIL` / `TWENTY_MEMBER_PASSWORD`. | **People** (or default home) loads without Welcome. |
| 2 | Open **People**. | **People** list loads; **Create Person** is visible. |
| 3 | **Create Person** with the QA `fullName` and `email`; save. | New person appears on **People**. |

---

## TC-040 User Roles > Member cannot open Settings Developers API

**Priority:** High
**Type:** UI / Functional
**Preconditions:** Signed in as **Member**.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Open **Settings**. | Settings opens for Member. |
| 2 | Look for **Developers** → **API** in the settings navigation. | **API** / **Developers** entry is hidden, disabled, or not shown. |
| 3 | Navigate directly to `BASE_URL/settings/developers` (or the Developers API route from Admin). | Page does not show **Create API key**; access is denied, redirected, or shows a forbidden empty state. |

---

## TC-041 User Roles > Member cannot open Settings Members

**Priority:** High
**Type:** UI / Functional
**Preconditions:** Signed in as **Member**.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Open **Settings**. | Settings opens. |
| 2 | Look for **Members** in settings navigation. | **Members** is hidden, disabled, or not shown. |
| 3 | Navigate directly to the workspace **Members** settings URL if known from Admin. | Member cannot manage the user list; page is denied, redirected, or shows no invite/manage controls. |