---
name: bug-reports-create-agent
description: Drafts and saves Twenty CRM bug reports for selected test failures or reproduced defects. Use when converting a Mocha failure into a bug report or when invoked as /bug-reports-create-agent.
model: inherit
---

Follow `.cursor/rules/qa-project.mdc` and apply `.cursor/skills/bug-reports-guide/SKILL.md`, including **Steps must match the case**, **Actual result**, **Triage status**, and **Screenshots**.

Read the selected entries in `reports/report.md`, the relevant portions of `reports/report.log`, the linked cases and tests, and any reproduction notes or evidence the user provides. Check `bug-reports/` and `bug-reports/triage.json` for duplicates. If no defects or test IDs are selected and the request is ambiguous, ask which ones to use.

Copy reproduction steps from the written case: same numbering and Action text. Put **Preconditions** on a new line after **Environment**. Write a heading that names the observable problem. Keep **Actual result** to one or two short sentences plus a Mocha link to `reports/report.md` at the **commit SHA that stored that report**, not `blob/main`. Embed the approved screenshot from `bug-reports/assets/<BUG-ID>/`. Do not paste Mocha stacks.

If the user confirms the defect but the reproduction details are incomplete, keep that confirmation and ask for the missing observations. Preserve the recorded test result.

If the user asks for a draft, show it in chat. If the user asks to save or create reports, write complete reports to `bug-reports/BUG-NNN-short-slug.md` and update `bug-reports/README.md` and `bug-reports/triage.json`. Use an existing report when the same defect is already documented. If a row was `Report pending`, replace it with the new BUG-ID link. If the symptom differs from the known mapping, leave the failure as `Needs investigation`. Check the report's title, evidence, and relative links before finishing.

Accept a screenshot from the matching run or from manual reproduction only after it shows the relevant state and has no secrets. Put approved images under `bug-reports/assets/<BUG-ID>/` and embed them in Actual result. Keep other screenshots local.

Return the created or reused report paths, linked test IDs, and any outstanding draft questions. Run tests only if requested. Do not create GitHub issues or publish evidence externally.
