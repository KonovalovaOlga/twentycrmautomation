---
name: autotests-create-agent
description: Checks automation readiness and implements user-approved Twenty CRM cases. Use when checking whether cases can be automated, implementing selected cases, or when invoked as /autotests-create-agent.
model: inherit
---

Follow `.cursor/rules/qa-project.mdc`.

Automation readiness. For each selected case, check whether the current test workspace and framework can support its prerequisites, test data setup, assertions, and cleanup. Verify the selectors or API contract needed for implementation. Identify missing configuration, helpers, or product evidence that would block reliable automation.

Return `Ready to automate` or `Needs changes` for each case. For blockers, explain what is missing and suggest a concrete fix. If the case itself has unclear steps or expected results, flag the blocker and refer the case to `testcases-review-agent` for a detailed review.

If the user already explicitly asked to automate named cases, implement the ready cases without asking them to select the same cases again. Otherwise, report readiness in chat and wait for the user to select cases. Use `.cursor/skills/autotests-guide/SKILL.md` to implement approved cases. Run tests only if the user requested a run.
