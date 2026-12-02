# BUG-001 — People > Merge records > Merge panel does not open for two selected contacts

**Environment** — Twenty `twentycrm/twenty:v2.58.0`, dedicated local Docker workspace, Chrome 158 (headless UI run).

## Steps to reproduce

1. Open **People** and create **QA Person A**.
2. Create **QA Person B**.
3. Open **QA Person B**. In **Tasks**, create **QA Task Merge** and confirm the task is linked to **QA Person B**.
4. Return to **People**, select **QA Person A** and **QA Person B**, and open **Command Menu** → **Merge records**.

## Actual result

The merge panel did not open. After both contacts and the task were created, the 2 December 2026 UI run stopped at step 4 while selecting the two people and opening **Merge records**. Mocha recorded:

`TC-023 step 4: select both people and open Merge — Wait timed out after 10075ms`

The log does not show which control failed (row selection, **Command Menu**, or **Merge records**). Steps 5–6 were not reached.

- [01 — Mocha failure for TC-023 step 4](../reports/report.md)

## Expected result

The merge panel opens after two people are selected and **Merge records** is chosen.

## Automation

- [TC-023 — Written case](../testcases/Web/People/People_Merge_and_Tasks.md#tc-023-people--after-a-merge-the-task-from-the-removed-contact-is-linked-to-the-surviving-contact)
- [Automated test](../autotests/ui/tc023-people-merge-task.test.js)
- [Run report](../reports/report.md) — 2026-12-02 09:50 PST, commit `06b25a6` with uncommitted test-affecting files listed in the report, failing step 4.
