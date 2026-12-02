---
name: testcases-guide
description: Proposes high-priority UI and HTTP API test cases for Twenty CRM.
---

# Twenty CRM Test Case Design

## When to use

Use when `/testcases-guide` is invoked or I ask for new or updated test cases for Twenty CRM. If the feature or type (UI vs API) is unclear, ask first.

## Repository layout (current)

```
testcases/
  README.md
  00-docs/QA_Data_and_UI_Conventions.md
  Web/
    README.md
    <Module>/              # e.g. People, Companies, Tasks
      README.md            # optional module intro
      <Topic>.md           # case file(s)
    Login_Form/
    User_Roles/
    Settings/
    Tasks/
    Security/
    Navigation/
  API_Testing/
    README.md
    Core_REST_Reference.md
    <Topic>.md             # e.g. GET_Auth_and_Errors.md
```

Add and edit cases only in **module files** under `Web/` or `API_Testing/`. The entry point is [`testcases/README.md`](../../testcases/README.md).

**Examples to copy:** `testcases/Web/People/People_Records_and_Search.md`, `testcases/Web/Opportunities/Opportunities_Amount_and_Currency.md`, `testcases/API_Testing/POST_Create_and_Read.md`.

## Choose cases

- Scan [`testcases/Web/README.md`](../../testcases/Web/README.md) and [`testcases/API_Testing/README.md`](../../testcases/API_Testing/README.md) for gaps.
- Propose up to three high-value cases unless I ask for more. Say when coverage is already sufficient.
- Prioritize data loss, wrong persisted data, blocked access, and bad API auth.

## IDs and placement

- **UI:** `TC-XXX` (three digits). Next free ID: highest existing + 1 (currently through **TC-050**).
- **API:** `API-XXX` (through **API-015** today).
- **Heading breadcrumb:** `## TC-XXX Area > behavior` (no `Twenty CRM >` prefix; no en-dash after the ID).
- Put the case in the module folder that owns the feature. Create a new `<Topic>.md` when the theme is new (e.g. `People_Merge_and_Tasks.md`); append to an existing file if it fits the same **Scope** block.
- After adding cases, update `testcases/Web/README.md` (or `API_Testing/README.md`) and `testcases/README.md` counts if the user asked to land changes in the repo.

## Module file format

Each `.md` file under Web or API_Testing:

1. `# Module — short title`
2. `---`
3. **Scope** (what this file covers)
4. **Out of Scope** (what belongs elsewhere)
5. **Table of Contents** with markdown links to each `## TC-XXX …` / `## API-XXX …` heading (GitHub-style anchors: lowercase, hyphens, `>` → `--`).
6. `---` between cases

No **End Notes** and no “verify locally / check on your instance” disclaimers. Shared workspace assumptions live in [`testcases/README.md`](../../testcases/README.md) (**Assumed workspace**); shared UI rules in [`00-docs/QA_Data_and_UI_Conventions.md`](../../testcases/00-docs/QA_Data_and_UI_Conventions.md). Every **Expected Result** must be assertable on that workspace (no “may vary”, “or equivalent”, optional HTTP codes).

No portfolio “examples only” disclaimer. **No emojis** in headings or TOC.

## Single case format

```markdown
## TC-030 People > Short behavior name

**Priority:** High | Medium | Low
**Type:** UI / Functional | API / Functional | UI / API | API / Metadata
**Preconditions:** … (only when required)
**Test data:** … (`qaPerson({ label: '…' })`, …) when not obvious
**Related:** TC-… or API-… (optional cross-links)

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | … | … |

**Postconditions:** … (optional; end state of the scenario, not teardown instructions)
```

Do **not** add: **Cleanup**, **Status**, **Estimate**, **Assigned To**, **Execution Status**, **General Expected Result**, or **Defects** unless I explicitly ask. Teardown belongs in automation (`after()` by id, leftover sweep in `mochaHooks`, API `after` hooks) per [`QA_Data_and_UI_Conventions.md`](../../testcases/00-docs/QA_Data_and_UI_Conventions.md), not in the case file.

**Expected Result** rows state **correct** product behavior (what should happen). Do not weaken expectations with hedging footnotes.

Case heading: `## {TC|API}-NNN` + breadcrumb from the old Title line **without** the `Twenty CRM >` prefix (e.g. `## TC-017 Opportunity record > Stage change persists on the record`). Do **not** use **Title**, **Section**, **Template**, or **References** metadata lines.

One observable expectation per table row. Use **Twenty** UI labels (**Command Menu**, **Search any field**, **Settings → Developers → API**) verified in the product or repo, not invented paths.

## QA data and API bodies

- Follow [`testcases/00-docs/QA_Data_and_UI_Conventions.md`](../../testcases/00-docs/QA_Data_and_UI_Conventions.md) and `lib/testData.js` (`qaPerson`, `qaCompany`, `qaOpportunity`, `{suffix}`, `{label}`).
- UI display names map to API `name.firstName` / `name.lastName` as in the shared doc.
- Core REST: paths under `/rest/…`; confirm fields and status codes from workspace OpenAPI `{BASE_URL}/rest/open-api/core` or [`Core_REST_Reference.md`](../../testcases/API_Testing/Core_REST_Reference.md).
- Currency amounts: `amountMicros` = major units × 1_000_000 (e.g. 1500 USD → `1500000000`).
- Task links: `POST /rest/taskTargets` with `taskId` and `targetPersonId` / `targetCompanyId` / `targetOpportunityId` per link when the case needs API setup.
- Metadata changes: **Settings → Developers → API** playground, Metadata schema — not Core REST record paths.

## UI vs API in one case

Hybrid cases are allowed (UI steps + REST checks). Put them under **Web** if the primary actor is the UI; under **API_Testing** only when every step is HTTP/GraphQL.

## Writing rules

- English only. Short steps. Runnable alone. Do not add **Cleanup** to cases; the repo deletes QA data by id in tests and leftover records by this run's label.
- If behavior depends on settings, state that in **Preconditions** and write **Expected Result** for this workspace (pinned Twenty version in README), not “may vary”.
- When proposing cases in chat, wait for my review. Do not edit repo files or write automation unless I ask to apply the cases to the repository.