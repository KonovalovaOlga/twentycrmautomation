# Defects found by automation

Product defects confirmed from the published Mocha run. Each completed report has one observable symptom. Permanent BUG-ID links live here, in `triage.json`, and in the bug files. Mocha evidence links point at `reports/report.md` in the commit that stored that run, not at `main`.

| ID | Location | Observed behavior | Related tests |
| --- | --- | --- | --- |
| [BUG-001](BUG-001-people-merge-panel-does-not-open.md) | People > Merge records | Merge panel does not open for two selected contacts | [TC-023](../testcases/Web/People/People_Merge_and_Tasks.md#tc-023-people--after-a-merge-the-task-from-the-removed-contact-is-linked-to-the-surviving-contact) |
| [BUG-002](BUG-002-task-linked-company-missing.md) | Tasks > Task details | Linked company is missing after saving | [TC-027](../testcases/Web/Tasks/Tasks_Relations.md#tc-027-tasks--relations--task-shows-all-three-linked-records) |

## Drafts

These files keep an ID and screenshot. They are **not** confirmed product defects and are not in the index above.

| ID | Location | Why it is still a draft |
| --- | --- | --- |
| [BUG-003](BUG-003-dashboard-next-control-missing.md) | Dashboards > Custom component | Empty **Tab 1** / **Add widget**. This run does not show that a company list widget was saved before reopen. |

## Failure mapping

Match a Mocha failure with **both** the test ID and the recorded symptom. A matching test ID with a different error is `Needs investigation`. A confirmed product defect can still have an unknown root cause.

| Test ID | Known symptom | Triage status |
| --- | --- | --- |
| TC-023 | Merge panel did not open after clicking Merge People | Confirmed product defect · [BUG-001](BUG-001-people-merge-panel-does-not-open.md) |
| TC-023 | Timeout of 60000ms exceeded | Confirmed product defect · [BUG-001](BUG-001-people-merge-panel-does-not-open.md) |
| TC-027 | TaskLink company not listed | Confirmed product defect · [BUG-002](BUG-002-task-linked-company-missing.md) |
| TC-038 | Create API key control not visible | Not a product defect |

## Checked, not a product defect

**TC-038** — Signed in as **Admin**, **Settings → Developers → API**. The page shows the **API Keys** list and a **+ Create API key** control. It is an `<a href="/settings/developers/apis/new">` link, not a button. Quick Start is still valid: create the key from that control. The published Mocha failure was an autotest miss. The locator now matches `a` or `button`.

![Admin Developers API page with Create API key link](assets/TC-038/create-api-key-link.png)
