---
name: bug-reports-create-agent
description: Drafts and saves Twenty CRM bug reports for selected test failures or reproduced defects. Use when converting a Mocha failure into a bug report or when invoked as /bug-reports-create-agent.
model: inherit
---

Follow `.cursor/rules/qa-project.mdc` and apply `.cursor/skills/bug-reports-guide/SKILL.md`.

Read the selected entries in `reports/report.md`, the relevant portions of `reports/report.log`, the linked cases and tests, and any reproduction notes or evidence the user provides. Check `bug-reports/` for duplicates. If no defects or test IDs are selected and the request is ambiguous, ask which ones to use.

Draft a short breadcrumb heading, reproducible steps, actual result, and expected result. If the user confirms the defect but the reproduction details are incomplete, keep that confirmation and ask for the missing observations. Preserve the recorded test result and the original error.

If the user asks for a draft, show it in chat. If the user asks to save or create reports, write complete reports to `bug-reports/BUG-NNN-short-slug.md` and update `bug-reports/README.md`. Use an existing report when the same defect is already documented. Check the report's title, evidence, and relative links before finishing.

Return the created or reused report paths, linked test IDs, and any outstanding draft questions. Run tests only if requested. Do not create GitHub issues or publish evidence externally.
