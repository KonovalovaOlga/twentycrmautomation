# Tasks — Relations

---

## Scope

One task linked to a person, a company, and an opportunity via API; all three appear in the task relation UI.

---

### Out of Scope

Creating task targets only from the UI; workflow-generated tasks.

---

## Table of Contents

- [TC-027 Tasks > Relations > Task shows all three linked records](#tc-027-tasks--relations--task-shows-all-three-linked-records)

---

## TC-027 Tasks > Relations > Task shows all three linked records

**Priority:** Medium
**Type:** UI / API
**Test data:** `qaPerson({ label: 'TaskLink' })`, `qaCompany({ label: 'TaskLink' })`, `qaOpportunity({ label: 'TaskLink' })`. Task title: unique `QA Task link {suffix}`.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | `POST /rest/people` with the **Person body** for **TaskLink**; save `id`. | HTTP **201**. |
| 2 | `POST /rest/companies` with **Company body** for **TaskLink**; save `id`. | HTTP **201**. |
| 3 | `POST /rest/opportunities` with **Opportunity body** for **TaskLink**; save `id`. | HTTP **201**. |
| 4 | `POST /rest/tasks` with `{ "title": "<QA task title>" }`; save `taskId`. | HTTP **201**; response includes task `id`. |
| 5 | Open **Tasks**, open the QA task by title. | The task record opens. |
| 6 | `POST /rest/taskTargets` with `{ "taskId", "targetPersonId" }`. | HTTP **201**; link exists. |
| 7 | `POST /rest/taskTargets` with `{ "taskId", "targetCompanyId" }`. | HTTP **201**; link exists. |
| 8 | `POST /rest/taskTargets` with `{ "taskId", "targetOpportunityId" }`. | HTTP **201**; link exists. |
| 9 | Refresh the task; open the relations / linked-records control. | The linked-records list shows exactly three linked records. |
| 10 | Find the **TaskLink** person by `fullName`. | Person is listed as linked. |
| 11 | Find the **TaskLink** company by name. | Company is listed as linked. |
| 12 | Find the **TaskLink** opportunity by name. | Opportunity is listed as linked. |

**Postconditions:** One task with three `taskTarget` records (person, company, opportunity).
