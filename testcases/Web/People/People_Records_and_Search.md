# People — Twenty CRM UI Test Cases

---

## Scope

People list and record: create, rename, search, reload, company link, special characters, delete, duplicate email.

---

### Out of Scope

Login and role-based access (see **Login_Form**, **User_Roles**).

---

## Table of Contents

- [TC-001 People list > Create person appears in list after save](#tc-001-people-list--create-person-appears-in-list-after-save)
- [TC-002 Person record > Renamed person keeps the new display name](#tc-002-person-record--renamed-person-keeps-the-new-display-name)
- [TC-003 People list > Search finds an existing person](#tc-003-people-list--search-finds-an-existing-person)
- [TC-004 People list > Search finds no person that was never created](#tc-004-people-list--search-finds-no-person-that-was-never-created)
- [TC-005 People list > Search finds person under new name after rename](#tc-005-people-list--search-finds-person-under-new-name-after-rename)
- [TC-006 People list > Search does not find old name after rename](#tc-006-people-list--search-does-not-find-old-name-after-rename)
- [TC-007 Person record > Name and email unchanged after reload](#tc-007-person-record--name-and-email-unchanged-after-reload)
- [TC-008 Person record > Company unlinked and still absent after reload](#tc-008-person-record--company-unlinked-and-still-absent-after-reload)
- [TC-009 People list > Quotes and angle brackets appear as plain text](#tc-009-people-list--quotes-and-angle-brackets-appear-as-plain-text)
- [TC-010 People list > Deleted person not found by search](#tc-010-people-list--deleted-person-not-found-by-search)
- [TC-011 People create form > Duplicate email shows error and blocks second person](#tc-011-people-create-form--duplicate-email-shows-error-and-blocks-second-person)

---

## TC-001 People list > Create person appears in list after save

**Priority:** High
**Type:** UI / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to **People**. | The People list opens. |
| 2 | Click **Create Person**. | The person creation form opens. |
| 3 | Enter unique name `QA Person {suffix}`. | The name field shows the entered text. |
| 4 | Click **Create** on the form. | The form closes; the person exists. |
| 5 | Search the **People** list for that name (see **Search**). | The results include that person. |

---

## TC-002 Person record > Renamed person keeps the new display name

**Priority:** Medium
**Type:** UI / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to **People**. | The People list opens. |
| 2 | Create person `QA Person Old {suffix}`. | The person is created with that display name. |
| 3 | Open that person. | The person record opens. |
| 4 | **Rename a person** (Shared UI) to `QA Person New {suffix}`. | The record title shows `QA Person New {suffix}`. |
| 5 | Open `QA Person New {suffix}` from the list. | The displayed name is `QA Person New {suffix}`. |

---

## TC-003 People list > Search finds an existing person

**Priority:** Medium
**Type:** UI / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to **People**. | The People list opens. |
| 2 | Create person `QA Person Search {suffix}`. | The person is created. |
| 3 | Search for `QA Person Search {suffix}`. | The results include that person. |

---

## TC-004 People list > Search finds no person that was never created

**Priority:** Medium
**Type:** UI / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to **People**. | The People list opens. |
| 2 | Search for `QA-no-such-person-{suffix}` without creating that person. | No table rows; the string does not appear on the list. |

---

## TC-005 People list > Search finds person under new name after rename

**Priority:** Medium
**Type:** UI / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to **People**. | The People list opens. |
| 2 | Create person `QA Person SearchOld {suffix}`. | The person is created. |
| 3 | Open the person; **Rename a person** to `QA Person SearchNew {suffix}`. | The record shows the new name. |
| 4 | Navigate to **People**. | The People list opens. |
| 5 | Search for `QA Person SearchNew {suffix}`. | The results include the new name. |

---

## TC-006 People list > Search does not find old name after rename

**Priority:** Medium
**Type:** UI / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to **People**. | The People list opens. |
| 2 | Create person `QA Person From {suffix}`. | The person is created. |
| 3 | Open the person; **Rename a person** to `QA Person To {suffix}`. | The record shows the new name. |
| 4 | Navigate to **People**. | The People list opens. |
| 5 | Search for `QA Person From {suffix}`. | No table rows; the old name does not appear on the list. |

---

## TC-007 Person record > Name and email unchanged after reload

**Priority:** Medium
**Type:** UI / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to **People**; click **Create Person**. | The creation form opens. |
| 2 | Enter name `QA Person Reload {suffix}`. | The name field shows the text. |
| 3 | Enter email `qa.person.{suffix}@example.com`. | The email field shows the address. |
| 4 | Click **Create**. | The person is created. |
| 5 | Open that person. | The record opens. |
| 6 | Reload the browser tab. | The same person record opens. |
| 7 | Check name and email on the record. | Name and email match steps 2–3. |

---

## TC-008 Person record > Company unlinked and still absent after reload

**Priority:** High
**Type:** UI / Functional
**Related:** API **API-014** / **API-015** when the company is deleted via API instead of UI.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create company `QA Company Link {suffix}`. | The company exists. |
| 2 | Create person `QA Person Link {suffix}` linked to that company (see **Link company on create**). | The person is created. |
| 3 | Open the person; check **Company**. | The company name is shown. |
| 4 | **Unlink company** (Shared UI). | **Company** no longer shows that company. |
| 5 | Reload the person record; check **Company**. | The company is still not shown. |

---

## TC-009 People list > Quotes and angle brackets appear as plain text

**Priority:** Medium
**Type:** UI / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to **People**; click **Create Person**. | The creation form opens. |
| 2 | Enter `QA Person {suffix} "test" <ok>`. | The field contains the full string. |
| 3 | Click **Create**. | The person is created. |
| 4 | Search the list for that full string. | A row shows the exact string, including quotes and angle brackets. |

---

## TC-010 People list > Deleted person not found by search

**Priority:** High
**Type:** UI / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create person `QA Person Del {suffix}`. | The person is created. |
| 2 | Open the person; **Delete** (Shared UI). | A deleted confirmation message appears. |
| 3 | Navigate to **People**; search for `QA Person Del {suffix}`. | No table rows; the name does not appear. |

---

## TC-011 People create form > Duplicate email shows error and blocks second person

**Priority:** High
**Type:** UI / Functional
**Related:** **API-011** (duplicate `primaryEmail` → HTTP **400**).

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create person `QA Person Dup {suffix}` with email `qa.person.{suffix}@example.com`. | The first person is created. |
| 2 | Click **Create Person** again. | The creation form opens. |
| 3 | Enter name `QA Person Dup Other {suffix}` and the **same** email as step 1. | The email field shows that address. |
| 4 | Click **Create**. | Message: `This record already exists. Please check your data and try again.` |
| 5 | **Dismiss create form**; search for `QA Person Dup Other {suffix}`. | No table rows; that person does not exist. |
