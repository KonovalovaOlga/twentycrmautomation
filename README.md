# Twenty CRM QA automation

[Twenty CRM](https://github.com/twentyhq/twenty) is the open-source application under test. This repository is my QA portfolio project built around it.

I test creating, editing, searching, and deleting records, API authentication, and links between records. Because “it worked once” deserves a second opinion.

I also use Cursor to help design cases and write tests. I choose what to automate and review the results.

## Requirements

- Node.js 20 or newer and npm
- Google Chrome
- Docker with a local Twenty instance, image `twentycrm/twenty:v2.58.0`
- A dedicated QA user and a Twenty API key

Install Twenty using the [Docker Compose guide](https://docs.twenty.com/developers/self-host/capabilities/docker-compose). Pin the image to `twentycrm/twenty:v2.58.0`. Selectors, routes, and API expectations in this repository were checked against that version.

## Setup

Clone this repository, open its directory, and run:

```bash
npm install
cp .env.example .env
```

Fill in `.env`:

| Variable | Value |
|----------|-------|
| `BASE_URL` | Local Twenty URL, usually `http://localhost:3000` |
| `TWENTY_EMAIL` | QA user email |
| `TWENTY_PASSWORD` | QA user password |
| `TWENTY_API_KEY` | Key from Settings → Developers → API → Create key |

Save the API key when it appears. Twenty shows it once.

Keep `.env` out of Git. Your password does not need a public portfolio.

## Run tests

Start Twenty and check that it opens in your browser.

```bash
npm run test:ui    # Selenium + Mocha in Chrome
npm run test:api   # HTTP API + Mocha
```

`npm test` runs the UI suite. Mocha prints results in the terminal. Each UI or API run also writes `reports/report.md` and `reports/report.log` from that real output.

Before the suite starts, the same commands check the report date. If the run is more than 10 days old, both files are deleted. If the date is missing or invalid, the files stay and a warning is printed. `npm run prune:report` runs that check on its own.

Tests use synthetic QA data. The UI cleanup test, `tc999`, removes leftover QA records. API tests delete their records during teardown.

## Coverage

| Type | Cases | Test code |
|------|-------|-----------|
| UI | 22 cases, [TC-001–TC-022](testcases/testcases.md) | `tests/ui/` |
| API | 15 cases, [API-001–API-015](testcases/api-testcases.md) | `tests/api/` |

UI cases cover People, Companies, Opportunities, Dashboards, and Campaigns.

API cases cover creating and reading records, authentication errors, field selection, linked records, batches, duplicate emails, and deletion.

API paths and fields come from the local workspace OpenAPI schema at `/rest/open-api/core` and the [Twenty API documentation](https://docs.twenty.com/developers/extend/api).

## Cursor skills and agents

**Skills** are guides. **Agents** follow those guides and the shared project rules.

| Skill | What the guide covers |
|-------|----------------------|
| `testcases-guide` | Choosing important UI or API cases and writing them from existing examples |
| `autotests-guide` | Writing, fixing, and reviewing Mocha UI and HTTP API tests |

| Agent | What it does |
|-------|--------------|
| `testcases-agent` | Uses `testcases-guide` to propose cases for the feature I request. It does not edit files. |
| `testcases-review-agent` | Uses `testcases-guide` to review written cases for unclear steps and results. It does not edit files. |
| `autotests-agent` | Checks that selected cases are ready to automate (`testcases-guide`), then writes tests for the cases I choose (`autotests-guide`). Runs tests only if I ask. |
| `autotests-review-agent` | Uses `autotests-guide` to review selected automated tests against their cases. It does not edit files. |

### 1. Propose cases

```text
/testcases-agent Propose important UI cases for searching people after a rename.
```

The agent shows cases in chat. I choose which ones to keep.

### 2. Review cases

```text
/testcases-review-agent Review TC-001–TC-022 in testcases/testcases.md.
```

The agent reports unclear steps or expected results and waits for my decision.

### 3. Write automated tests

```text
/autotests-agent Automate the cases I selected above.
```

After writing the tests, the agent shows the test command. It runs the suite only if I ask, including when that request was part of the original task.

```text
/autotests-agent Automate the selected cases and run the relevant suite.
```

### 4. Review automated tests

```text
/autotests-review-agent Review the Mocha tests for TC-001–TC-022 and API-001–API-015.
```

The agent reports locator, wait, and cleanup issues in chat. I decide what to change.

I review the code and results. Cursor does the typing. I keep the final vote.

## Project structure

| Path | Purpose |
|------|---------|
| `testcases/` | Written test cases |
| `tests/ui/`, `tests/api/` | Automated tests |
| `components/` | UI page objects |
| `lib/` | Browser setup, waits, test data, API clients, and cleanup |
| `config/` | Base URL and env loading |
| `scripts/mochaReport.js` | Mocha reporter that writes the run report |
| `scripts/reportLib.js` | Report text, log sanitizing, and prune helpers |
| `scripts/pruneReport.js` | Deletes a report older than 10 days |
| `.cursor/rules/` | Shared project rules |
| `.cursor/skills/` | `testcases-guide` and `autotests-guide` |
| `.cursor/agents/` | `testcases-agent`, `testcases-review-agent`, `autotests-agent`, `autotests-review-agent` |
| `reports/` | Latest local report (`reports/report.md`, `reports/report.log`) |

## Limitations

- Tests cover selected behaviors in one local Twenty workspace.
- UI tests share one Chrome session and log in once.
- A full API run may hit HTTP `429`. Wait and rerun the failed file.
- Twenty updates may require changes to selectors, routes, and API expectations.
- GitHub Actions is not configured. Tests currently run locally.
- `reports/report.md` and `reports/report.log` are written from the latest local Mocha runs. They are deleted if that run is more than 10 days old. A missing or invalid date is kept, with a warning.
