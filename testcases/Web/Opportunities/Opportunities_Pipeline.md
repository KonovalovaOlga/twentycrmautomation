# Opportunities — Twenty CRM UI Test Cases

---

## Scope

Opportunity stage on record and search after rename.

---

### Out of Scope

Custom pipeline configuration.

---

## Table of Contents

- [TC-017 Opportunity record > Stage change persists on the record](#tc-017-opportunity-record--stage-change-persists-on-the-record)
- [TC-018 Opportunities list > Old name not visible after rename](#tc-018-opportunities-list--old-name-not-visible-after-rename)

---

## TC-017 Opportunity record > Stage change persists on the record

**Priority:** Medium
**Type:** UI / Functional
**Preconditions:** Default pipeline includes **New** and **Screening** (standard Twenty workspace).

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create opportunity `QA Opp Stage {suffix}`. | The opportunity is created. |
| 2 | Open it; check **Stage**. | **Stage** is **New**. |
| 3 | Open **Stage**; choose **Screening**. | **Stage** shows **Screening**. |
| 4 | Leave and open the same opportunity again. | **Stage** is still **Screening**. |

---

## TC-018 Opportunities list > Old name not visible after rename

**Priority:** Medium
**Type:** UI / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create opportunity `QA Opp Old {suffix}`. | The opportunity is created. |
| 2 | Open it; double-click title; rename to `QA Opp New {suffix}`; press Enter. | The title shows the new name. |
| 3 | Navigate to **Opportunities**; search for `QA Opp Old {suffix}`. | No card or link shows the old name. |
