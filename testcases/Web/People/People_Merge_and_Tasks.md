# People — Merge and tasks

---

## Scope

Merge two people in the UI and verify that a task linked to the merged-away person is relinked to the surviving (primary) person.

---

### Out of Scope

Merge via `PATCH /rest/people/merge` only (no UI dialog).

---

## Table of Contents

- [TC-023 People > After a merge, the task from the removed contact is linked to the surviving contact](#tc-023-people--after-a-merge-the-task-from-the-removed-contact-is-linked-to-the-surviving-contact)

---

## TC-023 People > After a merge, the task from the removed contact is linked to the surviving contact

**Priority:** High  
**Type:** UI / Functional

| Record | Source | Display name |
|--------|--------|----------------|
| Contact A (primary) | `qaPerson({ label: 'A', suffix })` | `fullName` → **QA Person A {suffix}** |
| Contact B (merged away) | `qaPerson({ label: 'B', suffix })` | **QA Person B {suffix}** |
| Task | Fixed title + suffix | **QA Task Merge {suffix}** |

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Open **People** → **Create Person** and create **QA Person A** (`fullName`, email from test data). | **QA Person A** appears on the **People** list. |
| 2 | **Create Person** again and create **QA Person B**. | **QA Person B** appears on the **People** list. |
| 3 | Open **QA Person B**. In **Tasks**, create **QA Task Merge {suffix}** and confirm the task is linked to **QA Person B**. | The task is created and shows **QA Person B** in its relations. |
| 4 | Return to **People**, select **QA Person A** and **QA Person B**, and open **Merge** (Command Menu → **Merge records**). | The merge panel opens. |
| 5 | In the merge flow, choose **QA Person A** as the contact that remains (primary) and confirm **Merge**. | **QA Person A** remains in the **People** list. **QA Person B** no longer appears in the list. |
| 6 | Open **Tasks**, open **QA Task Merge {suffix}**, and check the linked person / relations. | The task exists and is linked to **QA Person A** (`fullName`). |

**Postconditions:** **QA Person A** is the surviving contact, and the task is linked to it.