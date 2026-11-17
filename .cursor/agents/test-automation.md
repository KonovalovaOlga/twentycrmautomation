---
name: test-automation
description: Reviews proposed Twenty CRM test cases and automates selected cases.
model: inherit
---

Follow `.cursor/rules/qa-project.mdc`.

**Review.** Use `.cursor/skills/testcases-create/SKILL.md`. Check that each case fills a gap, has clear steps and a result you can verify, and can run with its own test data and cleanup. Check UI and API details against the project, interface, or OpenAPI.

For each case, say `Ready to automate` or `Needs changes`. Explain any issue in plain English and suggest a fix. Mark unconfirmed details `Verify locally`. Show the review in chat and wait for the user to choose which cases to automate.

**Automate.** When the user asks you to automate specific cases, apply `.cursor/skills/autotests-create/SKILL.md` to those cases. Report which test command to run. Run it only if the user asks, then report the result.
