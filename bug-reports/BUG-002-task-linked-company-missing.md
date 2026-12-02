# BUG-002 — Tasks > Task details > Linked company is missing after saving

**Environment** — Twenty `twentycrm/twenty:v2.58.0`, dedicated local Docker workspace, Chrome 158 (headless UI run). Mocha HEAD `3d3506d` with uncommitted test-affecting files listed in that report. Published report commit `1c4c9ee`.

## Steps to reproduce

1. `POST /rest/people` with the **Person body** for **TaskLink**; save `id`.
2. `POST /rest/companies` with **Company body** for **TaskLink**; save `id`.
3. `POST /rest/opportunities` with **Opportunity body** for **TaskLink**; save `id`.
4. `POST /rest/tasks` with `{ "title": "<QA task title>" }`; save `taskId`.
5. Open **Tasks**, open the QA task by title.
6. `POST /rest/taskTargets` with `{ "taskId", "targetPersonId" }`.
7. `POST /rest/taskTargets` with `{ "taskId", "targetCompanyId" }`.
8. `POST /rest/taskTargets` with `{ "taskId", "targetOpportunityId" }`.
9. Refresh the task; open the relations / linked-records control.
10. Find the **TaskLink** person by `fullName`.
11. Find the **TaskLink** company by name.
12. Find the **TaskLink** opportunity by name.

## Actual result

The linked person was visible. The linked company was missing. `POST /rest/taskTargets` for the company returned HTTP 201.

![Open task Relations list: the contact is shown and the company is not](assets/BUG-002/task-relations-person-only.png)

[Mocha report — TC-027, step 11](https://github.com/KonovalovaOlga/twentycrmautomation/blob/1c4c9ee04e8824872a4c0271972e1b8216e57525/reports/report.md)

## Expected result

Company is listed as linked.

## Automation

- [TC-027 — Written case](../testcases/Web/Tasks/Tasks_Relations.md#tc-027-tasks--relations--task-shows-all-three-linked-records)
- [Automated test](../autotests/ui/tc027-task-relations.test.js)
