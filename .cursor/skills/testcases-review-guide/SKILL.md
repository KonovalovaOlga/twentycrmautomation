---
name: testcases-review-guide
description: Reviews written Twenty CRM test cases for clarity, structure, and Twenty CRM accuracy.
---

# Twenty CRM Test Case Review

## When to use

Use when `/testcases-review-agent` is invoked, when I ask to review test cases, or when checking draft cases before automation.

Read cases from `testcases/Web/` and `testcases/API_Testing/`, not from obsolete flat dumps unless I paste them in chat.

## Document structure checklist

- Case lives in the correct **module folder** and file (see [`testcases/Web/README.md`](../../testcases/Web/README.md)).
- File has **Scope**, **Out of Scope**, **Table of Contents**, cases separated by `---`.
- TOC links match heading text (`## TC-023 People > …` → anchor `tc-023-people--…`).
- README module table lists the case ID if the case is merged to the repo.
- Shared rules in [`testcases/00-docs/QA_Data_and_UI_Conventions.md`](../../testcases/00-docs/QA_Data_and_UI_Conventions.md) are not contradicted.
- No emojis, no portfolio disclaimer, no **Status** / **Estimate** / **General Expected Result** blocks unless I asked for them.

## Case metadata checklist

- Heading is `## {ID} Module > …` (breadcrumb in the heading; no separate **Title** / **Section** / **Template** / **References**).
- **Priority** and **Type** present; optional **Preconditions**, **Test data**, **Related**; no **Cleanup**, no **Automation** / pre-labeled “known bug” blocks.
- **Preconditions** only when the case cannot run from steps alone (settings, seeded dashboard, custom metadata field).
- **Test data** names `lib/testData.js` helpers and `{suffix}` where needed.
- No **Cleanup** metadata (flag and remove if present). **Postconditions** only when the scenario’s end state is not obvious from the last step.

## Steps and results

Verify that:

- Steps say what to do; **Expected Result** is one clear pass/fail observation per row.
- Heading breadcrumb, steps, and results describe the same behavior.
- UI steps name the screen control (**Filter**, **Create Person**, **Command Menu**, field names) with enough context (e.g. which record, which dropdown is open).
- Search “not found” means finished load with **no matching row/name**, not a loading spinner.
- Persistence checks reload or reopen the record (or use REST GET) before asserting saved values.
- No fixed time sleeps; use “wait until … visible” where timing matters.

## Twenty CRM accuracy

Check against product behavior and this repo, not assumptions:

- Core REST paths and HTTP codes match local OpenAPI (`/rest/people`, `/rest/taskTargets`, **403** without key, **401** bad key, etc.).
- `amount.amountMicros` and `amount.currencyCode` on opportunities match documented scaling and preconditions (default USD).
- Person names: create form vs rename **First name** / **Last name** (see shared doc).
- Task relations use **taskTargets**, not invented relation endpoints.
- Metadata cases use Metadata GraphQL, not Core REST, for `updateOneField`-style changes.
- No **End Notes**, no `Verify locally`, no “check on your workspace” — remove and fold into Preconditions or explicit steps.

Flag any expected result that invents labels, URLs, or status codes not in OpenAPI or existing cases.

## Cross-case consistency

- UI names align with API bodies (`QA Person` + `{label} {suffix}`).
- **Related** links point to real TC/API IDs.
- Duplicate coverage across files is called out only if assertions conflict.

## Findings format

For each issue:

1. **Case ID** and file path (`testcases/Web/…`).
2. Quote or point to the unclear text.
3. Why it blocks execution or allows a false pass.
4. Concrete replacement wording (one short suggestion).

Group findings caused by the same root problem. Do not nitpick equivalent phrasing that matches existing project files.

## Verdict

- **`Ready for automation. No further changes required.`** when structure and expectations are clear and consistent with Twenty.
- **`Ready after local verification: [specific check].`** when only environment-dependent details remain but the case is otherwise executable.

Review each selected case once; after fixes, recheck reported items only.

Report in chat, most serious first. **Do not edit files**, write automation, or run tests unless I ask.