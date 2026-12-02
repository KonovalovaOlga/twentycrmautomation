# BUG-002 — Tasks > Relations > Linked company does not appear on the task

**Environment** — Twenty `twentycrm/twenty:v2.58.0`, dedicated local Docker workspace, Chrome 158 (headless UI run), Core REST for record setup.

## Steps to reproduce

1. Create a person, a company, an opportunity, and a task through Core REST (`POST /rest/people`, `/rest/companies`, `/rest/opportunities`, `/rest/tasks`).
2. Open **Tasks** and open the task by title.
3. Link the person, company, and opportunity with `POST /rest/taskTargets` (`targetPersonId`, `targetCompanyId`, `targetOpportunityId`).
4. Refresh the task and open the linked-records / relations list.

## Actual result

The TaskLink person was listed. The TaskLink company was not. Mocha recorded:

`TC-027 step 11: TaskLink company not listed`

The opportunity check (step 12) did not run because the company assertion failed first. All three `taskTarget` POSTs returned HTTP 201.

- [01 — Mocha failure for TC-027 step 11](../reports/report.md)

## Expected result

The relations list shows the linked person, company, and opportunity.

## Automation

- [TC-027 — Written case](../testcases/Web/Tasks/Tasks_Relations.md#tc-027-tasks--relations--task-shows-all-three-linked-records)
- [Automated test](../autotests/ui/tc027-task-relations.test.js)
- [Run report](../reports/report.md) — 2026-12-02 09:50 PST, commit `06b25a6` with uncommitted test-affecting files listed in the report, failing step 11.
