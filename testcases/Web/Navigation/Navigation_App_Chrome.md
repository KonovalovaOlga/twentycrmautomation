# Navigation — App chrome

---

## Scope

Reach core object lists via sidebar and start **Create Person** from the **Command Menu**.

---

## Table of Contents

- [TC-049 Navigation > Command Menu opens Create Person from People](#tc-049-navigation--command-menu-opens-create-person-from-people)
- [TC-050 Navigation > Sidebar opens People Companies and Opportunities lists](#tc-050-navigation--sidebar-opens-people-companies-and-opportunities-lists)

---

## TC-049 Navigation > Command Menu opens Create Person from People

**Priority:** Medium
**Type:** UI / Functional
**Preconditions:** Signed in as Admin. **People** list is open.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Click **Command Menu** (top bar; `aria-label` **Command Menu**). | Side panel opens with a search field (e.g. placeholder **Type anything...**). |
| 2 | In the panel search, type `Create Person`. | Matching actions appear. |
| 3 | Select **Create Person** (or equivalent create action for People). | Person create form opens (same as clicking **Create Person** on the list). |
| 4 | Press **Esc** or close the form without saving. | **People** list is visible again; **Create Person** on the list is still available. |

---

## TC-050 Navigation > Sidebar opens People Companies and Opportunities lists

**Priority:** High
**Type:** UI / Functional
**Preconditions:** Signed in as Admin.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | In the left sidebar, open **People**. | URL includes `/objects/people`; **Create Person** is visible. |
| 2 | In the sidebar, open **Companies**. | URL includes `/objects/companies`; **Create Company** (or equivalent list create control) is visible. |
| 3 | In the sidebar, open **Opportunities**. | Opportunities view loads; create control for opportunities is visible (e.g. **Create Opportunity**). |