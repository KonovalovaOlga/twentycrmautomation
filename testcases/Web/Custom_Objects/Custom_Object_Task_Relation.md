# Custom objects — Next Steps

---

## Scope

Creating a task from **+ Add New** in the **Next Steps** cell of the **QA Projects** table.

---

### Out of Scope

Notes relations; creating **QA Projects** during the case steps (see **Setup**).

---

## Table of Contents

- [TC-053 QA Projects > Next Steps > Add New creates and links a task](#tc-053-qa-projects--next-steps--add-new-creates-and-links-a-task)

---

## TC-053 QA Projects > Next Steps > Add New creates and links a task

**Priority:** Medium
**Type:** UI / Functional
**Preconditions:** Object **QA Projects** exists (singular **QA Project**), with a **Next Steps** relation to **Tasks** visible as a table column, and row **QA Project A**. Create that fixture once using **Setup**.
**Test data:** Task title `QA Task A {suffix}`.

**Setup** (once, signed in as **Admin**):

| Step | Action | Expected Result |
|------|--------|-----------------|
| S1 | Open **Settings → Data Model → + Add object**. | The new-object form opens. |
| S2 | Enter **QA Project** in **Singular name**, **QA Projects** in **Plural name**, and click **Save**. | **QA Projects** appears in Data Model and in the sidebar. |
| S3 | Open **QA Project** in Data Model. Click **+ New Field**, type **Relation**, target **Tasks**, name **Next Steps**, and save. | The **Next Steps** field exists on **QA Project**. |
| S4 | Open **QA Projects** in the sidebar and create **QA Project A**. If **Next Steps** is missing from the table, add it in the view column options. | The table shows **QA Project A** and an empty **Next Steps** column. |

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | In the **QA Projects** table, click the empty **Next Steps** cell in the **QA Project A** row. | The task picker opens. |
| 2 | In that picker, click **+ Add New**. | The task creation form opens. |
| 3 | Enter **QA Task A {suffix}** and save. | The task appears in the **Next Steps** cell. |
| 4 | Reload the page and check the same cell. | **QA Task A {suffix}** stays linked to **QA Project A**. |

**Postconditions:** **QA Project A**'s **Next Steps** cell shows the new task.
