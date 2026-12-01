# Companies — People links

---

## Scope

Moving a person between companies by linking them from the **company** record; the person’s **Company** field reflects the new company.

---

### Out of Scope

Bulk import; API-only `companyId` updates without UI (see **API-009**).

---

## Table of Contents

- [TC-026 Companies > People > Contact shows the new company after moving](#tc-026-companies--people--contact-shows-the-new-company-after-moving)

---

## TC-026 Companies > People > Contact shows the new company after moving

**Priority:** Medium
**Type:** UI / Functional
**Test data:** `qaCompany({ label: 'MoveFrom' })`, `qaCompany({ label: 'MoveTo' })`, `qaPerson({ label: 'Move' })` — use each `name` / `fullName`.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | **Companies → Create Company** — create **MoveFrom**. | **MoveFrom** appears on **Companies**. |
| 2 | **Create Company** — create **MoveTo**. | **MoveTo** appears on **Companies**. |
| 3 | **People → Create Person** — create the **Move** person with **Company** = **MoveFrom**. | On the new person, **Company** shows **MoveFrom**. |
| 4 | Open **MoveTo** on **Companies**. | The **MoveTo** company record opens. |
| 5 | On the company record, add the existing person (search by **Move** `fullName`). | The person appears in **MoveTo**’s related people list; they are not listed under **MoveFrom**. |
| 6 | Open the **Move** person record. | Field **Company** shows **MoveTo** (full name), not **MoveFrom**. |

**Postconditions:** Person is linked to **MoveTo**, not **MoveFrom**.
