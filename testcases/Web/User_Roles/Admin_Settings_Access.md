# User Roles — Admin access

---

## Scope

Workspace **Admin** can open member management and API developer settings.

---

### Out of Scope

Inviting users, changing another member’s role, creating API keys (covered separately when automating secrets).

---

## Table of Contents

- [TC-036 User Roles > Admin opens Settings Members](#tc-036-user-roles--admin-opens-settings-members)
- [TC-037 User Roles > Admin opens Settings Developers API](#tc-037-user-roles--admin-opens-settings-developers-api)
- [TC-038 User Roles > Admin sees Create API key on Developers API](#tc-038-user-roles--admin-sees-create-api-key-on-developers-api)

---

## TC-036 User Roles > Admin opens Settings Members

**Priority:** High
**Type:** UI / Functional
**Preconditions:** Signed in as **Admin** (`TWENTY_EMAIL` / `TWENTY_PASSWORD`).

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Open **Settings**. | Settings opens. |
| 2 | Open **Members** (workspace members). | Members page opens; workspace users are listed. |
| 3 | Confirm the current user row shows role **Admin**. | **Admin** role label is visible for the signed-in user. |

---

## TC-037 User Roles > Admin opens Settings Developers API

**Priority:** High
**Type:** UI / Functional
**Preconditions:** Signed in as **Admin**.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Open **Settings** → **Developers** → **API**. | API settings page opens. |
| 2 | Check the page heading or section title. | **API** or **API keys** section is visible. |

---

## TC-038 User Roles > Admin sees Create API key on Developers API

**Priority:** Medium
**Type:** UI / Functional
**Preconditions:** Signed in as **Admin**; at least zero existing keys is fine.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Open **Settings** → **Developers** → **API**. | API keys list or empty state is shown. |
| 2 | Find the control to add a key. | **Create API key** (or **+ API key**) is visible and enabled. |