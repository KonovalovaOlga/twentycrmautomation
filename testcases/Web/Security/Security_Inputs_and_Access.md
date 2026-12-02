# Security — Inputs and access

---

## Scope

Safe negative checks: search strings that resemble injection, deep link without a session, and a stronger stored-markup check than TC-009.

---

## Table of Contents

- [TC-046 People list > Search with SQL-like string does not break the list](#tc-046-people-list--search-with-sql-like-string-does-not-break-the-list)
- [TC-047 Access control > Guest deep link to People requires sign in](#tc-047-access-control--guest-deep-link-to-people-requires-sign-in)
- [TC-048 People record > Script-like name is stored and shown as plain text](#tc-048-people-record--script-like-name-is-stored-and-shown-as-plain-text)

---

## TC-046 People list > Search with SQL-like string does not break the list

**Priority:** Medium
**Type:** UI / Security
**Preconditions:** Signed in as Admin. **People** list is open.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Click **Filter** → **Search any field**. | Search input is focused. |
| 2 | Type `' OR '1'='1` and wait for the list to update. | No application error or blank crash screen; **People** chrome remains (e.g. **Create Person** still visible). |
| 3 | Review visible rows. | No unexpected dump of unrelated records; either no rows or only rows whose visible text matches the typed string. |
| 4 | Clear the filter or reload **People**. | List loads normally for an empty or default filter. |

---

## TC-047 Access control > Guest deep link to People requires sign in

**Priority:** High
**Type:** UI / Security
**Preconditions:** Fresh browser session (no cookies / incognito). Twenty is running at `BASE_URL`.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Open `BASE_URL/objects/people` without signing in. | User is not on a full **People** workspace view with data actions. |
| 2 | Check for sign-in. | Welcome **Continue** flow and/or URL contains `/welcome`. |
| 3 | Confirm protected UI. | **Create Person** is not available until valid sign-in (TC-030). |

---

## TC-048 People record > Script-like name is stored and shown as plain text

**Priority:** High
**Type:** UI / Security
**Related:** TC-009 (lighter special-character check).
**Test data:** Display name `QA Person {suffix} <script>alert(1)</script>` (unique `{suffix}`).

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | On **People**, click **Create Person**. | Create form opens. |
| 2 | Enter the test display name. | Field contains the full string. |
| 3 | Click **Create**. | Person is created; no script alert or dialog from the payload. |
| 4 | Search the list for `<script>`. | A row shows the name with markup visible as **text**, not as executed HTML. |
| 5 | Open the person record. | Title/heading shows the same plain text; still no script alert. |
| 6 | Delete the person (Shared UI). | Deleted confirmation appears. |