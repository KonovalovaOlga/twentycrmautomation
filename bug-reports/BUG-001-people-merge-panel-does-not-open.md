# BUG-001 — People > Merge records > Merge panel does not open for two selected contacts

**Environment** — Twenty `twentycrm/twenty:v2.58.0`, dedicated local Docker workspace, Chrome 158 (headless UI run). Mocha HEAD `008679b` with uncommitted test-affecting files listed in that report.

## Steps to reproduce

1. Open **People** → **Create Person** and create **QA Person A** (`fullName`, email from test data).
2. **Create Person** again and create **QA Person B**.
3. Open **QA Person B**. In **Tasks**, create **QA Task Merge {suffix}** and confirm the task is linked to **QA Person B**.
4. Return to **People**, select **QA Person A** and **QA Person B**, and open **Merge** (Command Menu → **Merge records**).
5. In the merge flow, choose **QA Person A** as the contact that remains (primary) and confirm **Merge**.
6. Open **Tasks**, open **QA Task Merge {suffix}**, and check the linked person / relations.

## Actual result

Step 4: **QA Person A** and **QA Person B** were both selected. Command Menu listed **Merge People**. The merge panel did not open. Steps 5–6 were not reached.

![People list with two QA contacts selected and Command Menu showing Merge People](assets/BUG-001/people-two-selected-command-menu.png)

[Mocha report — TC-023, step 4](https://github.com/KonovalovaOlga/twentycrmautomation/blob/008679b869e96a7ceda9075eebd1efa66ad2479e/reports/report.md)

## Expected result

The merge panel opens.

## Automation

- [TC-023 — Written case](../testcases/Web/People/People_Merge_and_Tasks.md#tc-023-people--after-a-merge-the-task-from-the-removed-contact-is-linked-to-the-surviving-contact)
- [Automated test](../autotests/ui/tc023-people-merge-task.test.js)
