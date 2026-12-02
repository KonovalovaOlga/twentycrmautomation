# BUG-001 — People > Merge records > Merge panel does not open for two selected contacts

**Environment** — Twenty `twentycrm/twenty:v2.58.0`, dedicated local Docker workspace, Chrome 158 (headless UI run). Mocha HEAD `3d3506d` with uncommitted test-affecting files listed in that report. Published report commit `1c4c9ee`.

## Steps to reproduce

1. Open **People** → **Create Person** and create **QA Person A** (`fullName`, email from test data).
2. **Create Person** again and create **QA Person B**.
3. Open **QA Person B**. In **Tasks**, create **QA Task Merge {suffix}** and confirm the task is linked to **QA Person B**.
4. Return to **People**, select **QA Person A** and **QA Person B**, and open **Merge** (Command Menu → **Merge records**).
5. In the merge flow, choose **QA Person A** as the contact that remains (primary) and confirm **Merge**.
6. Open **Tasks**, open **QA Task Merge {suffix}**, and check the linked person / relations.

## Actual result

Step 4 stopped with both contacts selected and Command Menu open. **Merge People** was listed; the merge panel did not open. Steps 5–6 were not reached.

![People list with two QA contacts selected and Command Menu showing Merge People](assets/BUG-001/people-two-selected-command-menu.png)

[Mocha report — TC-023, step 4](https://github.com/KonovalovaOlga/twentycrmautomation/blob/1c4c9ee04e8824872a4c0271972e1b8216e57525/reports/report.md)

## Expected result

The merge panel opens.

## Automation

- [TC-023 — Written case](../testcases/Web/People/People_Merge_and_Tasks.md#tc-023-people--after-a-merge-the-task-from-the-removed-contact-is-linked-to-the-surviving-contact)
- [Automated test](../autotests/ui/tc023-people-merge-task.test.js)
