# Tasks — Date picker

---

## Scope

Month and year labels in the **Due Date** calendar on a task record.

---

### Out of Scope

Changing the saved due date; locale-specific weekday labels.

---

## Table of Contents

- [TC-051 Record details > Date picker > Month and year are visible when browsing months](#tc-051-record-details--date-picker--month-and-year-are-visible-when-browsing-months)

---

## TC-051 Record details > Date picker > Month and year are visible when browsing months

**Priority:** Medium
**Type:** UI / Functional
**Preconditions:** A QA task has **Due Date** set to January 15, 2026. The QA user's interface language is English.

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Open the QA record and click the date field. | The calendar header shows January 2026. |
| 2 | Click the next-month arrow. | The calendar header shows February 2026. |

**Postconditions:** The calendar still shows the original due date until a day is clicked.
