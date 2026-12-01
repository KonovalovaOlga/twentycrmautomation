# Companies — Twenty CRM UI Test Cases

---

## Scope

Companies list and record: create, rename, search, delete.

---

### Out of Scope

—

---

## Table of Contents

- [TC-012 Companies list > Create company appears in list after save](#tc-012-companies-list--create-company-appears-in-list-after-save)
- [TC-013 Company record > Renamed company keeps the new title](#tc-013-company-record--renamed-company-keeps-the-new-title)
- [TC-014 Companies list > Search finds an existing company](#tc-014-companies-list--search-finds-an-existing-company)
- [TC-015 Companies list > Search finds no company that was never created](#tc-015-companies-list--search-finds-no-company-that-was-never-created)
- [TC-016 Companies list > Deleted company not found by search](#tc-016-companies-list--deleted-company-not-found-by-search)

---

## TC-012 Companies list > Create company appears in list after save

**Priority:** Medium
**Type:** UI / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to **Companies**; click **Create Company**. | The creation form opens. |
| 2 | Enter unique name `QA Company {suffix}`. | The name field shows the text. |
| 3 | Click **Create**. | The company exists. |
| 4 | Search for that name. | The results include that company. |

---

## TC-013 Company record > Renamed company keeps the new title

**Priority:** Medium
**Type:** UI / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create company `QA Company Old {suffix}`. | The company is created. |
| 2 | Open the company. | The company record opens. |
| 3 | Double-click the title; rename to `QA Company New {suffix}`; press Enter. | The title shows the new name. |
| 4 | Open `QA Company New {suffix}` from the list. | The title matches the new name. |

---

## TC-014 Companies list > Search finds an existing company

**Priority:** Medium
**Type:** UI / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create company `QA Company Search {suffix}`. | The company is created. |
| 2 | Search for `QA Company Search {suffix}`. | The results include that company. |

---

## TC-015 Companies list > Search finds no company that was never created

**Priority:** Medium
**Type:** UI / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to **Companies**. | The Companies list opens. |
| 2 | Search for `QA-no-such-company-{suffix}` without creating it. | No table rows; the string does not appear on the list. |

---

## TC-016 Companies list > Deleted company not found by search

**Priority:** Medium
**Type:** UI / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create company `QA Company Del {suffix}`. | The company is created. |
| 2 | Open the company; **Delete Company** (Shared UI). | A deleted confirmation message appears. |
| 3 | Search for `QA Company Del {suffix}`. | No table rows; the name does not appear. |
