---
name: bug-reports-guide
description: Writes and reviews concise Twenty CRM bug reports from reproduced product defects and automated test failures.
---

# Twenty CRM Bug Reports

## Write the heading

Use `# BUG-NNN — Area > Screen or feature > Observable problem`.

- Use the actual UI labels in navigation order. Separate levels with ` > `. Use only the levels needed to find the problem. For API bugs, use `Core REST API > Resource > Observable problem` and put the method and endpoint in the reproduction steps.
- End with a short, plain-English phrase that names the problem a developer will see. Prefer familiar words and active verbs.
- Keep one defect per heading. Avoid vague wording such as “doesn't work,” “issue,” or “test failed.” Keep test IDs, timeouts, selectors, and suspected causes out of the title.
- Before saving, read the heading alone. A developer should know where to look and what is wrong.

Illustrative examples:

- `BUG-001 — Tasks > Task details > Linked company is missing after saving`
- `BUG-002 — People > Search > Renamed contact still appears under its old name`

## Report format

```markdown
# BUG-NNN — Area > Feature > Observable problem

**Environment** — Twenty version, workspace type, and browser or API client when relevant.

**Preconditions** — Required role, settings, or records. Omit this block when none are needed.

## Steps to reproduce

1. Copy each Action from the written case, same numbering and UI labels.
2. Do not shorten or rewrite the flow.

## Actual result

One or two short sentences of what was on screen. Do not paste the Mocha stack or “Mocha recorded”.

[Mocha report — TC-NNN, step n](https://github.com/KonovalovaOlga/twentycrmautomation/blob/<commit-sha>/reports/report.md)

## Expected result

The Expected Result from the failing case step.

## Automation

- [TC-NNN or API-NNN — Written case](relative-path-to-case#heading)
- [Automated test](relative-path-to-test)
```

Put **Preconditions** on its own line after a blank line under **Environment**. Do not run it onto the Environment line.

## Steps must match the case

- Copy the **Action** column from the written case. Keep the same step numbers and on-screen labels so a reader can follow the case and the bug side by side.
- Do not invent a shorter path. Include setup steps from the case (including REST setup) when they are part of that case.
- Stop numbering at the last case step. Say in **Actual result** which step failed if the run stopped early.

## Actual result

Write what a person would notice, in one or two sentences. Example:

```markdown
## Actual result

The **Create Person** button was visible in the first tab and missing in the second. The second tab did not show the Welcome page.

[Mocha report — TC-044, step 4](https://github.com/KonovalovaOlga/twentycrmautomation/blob/<commit-sha>/reports/report.md)
```

Do not write captions such as `01 — Mocha failure` or quote the raw `AssertionError`. The Mocha link carries the test ID and step.

## Evidence and accuracy

- Use the test case for expected behavior. Use the reporter's reproduction notes, screenshots, recordings, or API evidence for actual behavior. Use the Mocha report for the test ID, failing step, and error. A timeout on its own only tells you what the test observed.
- Treat an explicit confirmation from the user as confirmation of the defect. Ask only for missing details that prevent someone from reproducing it or distinguishing actual from expected behavior.
- If details are missing, return a draft in chat with specific questions. Save a draft file only when requested and label it `Draft`. Keep drafts out of the confirmed defect index.
- Pin Mocha evidence to the commit that contains that `reports/report.md`. Use `https://github.com/KonovalovaOlga/twentycrmautomation/blob/<commit-sha>/reports/report.md`, not `blob/main/…`. `main` is overwritten by later runs. Put an approved screenshot in `bug-reports/assets/<BUG-ID>/` and embed it in Actual result so the next suite cannot replace the proof.
- Include only existing, shareable evidence and working links. Leave out unavailable screenshots. Redact credentials, tokens, and private data. Record local changes alongside the SHA if the source report indicates a modified working tree.
- Before assigning a new ID, check existing reports for the same observable behavior and conditions. Link additional failing tests to the existing report when they reproduce the same defect. Assign the next available `BUG-NNN` only for a new defect. Keep IDs stable.

## Triage status

Mocha `reports/report.md` labels each failure with a triage status. The status records what has been confirmed. A confirmed product defect can still have an unknown root cause.

| Status | When to use |
| --- | --- |
| `Confirmed product defect · BUG-NNN` | The failure matches a documented defect. Link the BUG-ID. |
| `Confirmed product defect · Report pending` | The owner confirmed the defect and no standalone report exists yet. |
| `Not a product defect` | The failure matches a known autotest or setup miss, not a product defect. |
| `Needs investigation` | A new failure, or the same test ID with a **different** symptom than the known mapping. |

Match using **both** the test ID and the recorded symptom in `bug-reports/triage.json` (mirrored in `bug-reports/README.md`). A test ID match alone is not enough. Keep BUG-ID links in the index and `triage.json` so they survive report regeneration.

When saving a new report, add or update the mapping and the index. If the row was pending, replace it with the new BUG-ID link. If the symptom differs from the known defect, leave the failure as `Needs investigation`.

## Screenshots

Failed UI tests may write a PNG under `test-results/screenshots/<run-id>/` (gitignored). Accept a screenshot from that matching run or from a manual reproduction. Before adding it to a report, confirm it shows the relevant page state and contains no secrets or private data. Copy approved images to `bug-reports/assets/<BUG-ID>/` and embed them in **Actual result** with a short caption. Leave other screenshots on disk. Never claim the image proves a click or outcome that it does not show.
