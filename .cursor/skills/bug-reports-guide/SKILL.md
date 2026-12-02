---
name: bug-reports-guide
description: Writes and reviews concise Twenty CRM bug reports from reproduced product defects and automated test failures.
---

# Twenty CRM Bug Reports

## Write the heading

Use `# BUG-NNN — Area > Screen or feature > Observable problem`.

- Use the actual UI labels in navigation order. Separate levels with ` > `. Use only the levels needed to find the problem. For API bugs, use `Core REST API > Resource > Observable problem` and put the method and endpoint in the reproduction steps.
- End with a short, plain-English phrase that says what goes wrong. Name the affected item and add the trigger or role only when it identifies the problem. Prefer familiar words and active verbs.
- Keep one defect per heading. Avoid vague wording such as “doesn't work,” “issue,” or “test failed.” Keep test IDs, timeouts, selectors, and suspected causes out of the title.
- Before saving, read the heading alone. A developer should know where to look and what they will see.

Illustrative examples:

- `BUG-001 — Tasks > Task details > Linked company is missing after saving`
- `BUG-002 — People > Search > Renamed contact still appears under its old name`

## Report format

```markdown
# BUG-NNN — Area > Feature > Observable problem

**Environment** — Twenty version, workspace type, and browser or API client when relevant.
**Preconditions** — Required role, settings, or records. Omit this line when none are needed.

## Steps to reproduce

1. Open the feature using its on-screen label.
2. Perform the action that triggers the defect.

## Actual result

Describe exactly what was observed. Quote relevant on-screen error text if available.

- [01 — Short caption explaining what the evidence shows](relative-path-to-evidence)

## Expected result

Describe the observable result required by the case or specification.

## Automation

- [TC-NNN or API-NNN — Written case](relative-path-to-case#heading)
- [Automated test](relative-path-to-test)
- [Run report](relative-path-to-report) — run date, SHA if recorded, and failing step.
```

## Evidence and accuracy

- Use the test case for expected behavior. Use the reporter's reproduction notes, screenshots, recordings, or API evidence for actual behavior. Use the Mocha report for the test ID, failing step, and error. A timeout on its own only tells you what the test observed.
- Treat an explicit confirmation from the user as confirmation of the defect. Ask only for missing details that prevent someone from reproducing it or distinguishing actual from expected behavior.
- If details are missing, return a draft in chat with specific questions. Save a draft file only when requested and label it `Draft`. Keep drafts out of the confirmed defect index.
- Use short captions for evidence, in reproduction order. Include only existing, shareable evidence and working links. Leave out unavailable screenshots. Redact credentials, tokens, and private data. Record local changes alongside the SHA if the source report indicates a modified working tree.
- Before assigning a new ID, check existing reports for the same observable behavior and conditions. Link additional failing tests to the existing report when they reproduce the same defect. Assign the next available `BUG-NNN` only for a new defect. Keep IDs stable.
