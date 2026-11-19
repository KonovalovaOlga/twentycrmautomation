# Twenty CRM QA automation

[Twenty CRM](https://github.com/twentyhq/twenty) is the open-source application under test. This repository is my QA portfolio project built around it.

I test creating, editing, searching, and deleting records, API authentication, and links between records. Because “it worked once” deserves a second opinion.

I also use Cursor to help design cases and write tests. I choose what to automate and review the results.

## Requirements

- Node.js 20 or newer and npm
- Google Chrome
- Docker with a local Twenty instance
- A dedicated QA user and a Twenty API key

Install Twenty using the [Docker Compose guide](https://docs.twenty.com/developers/self-host/capabilities/docker-compose).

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

`npm test` runs the UI suite. Mocha prints results in the terminal. `npm run prune:report` deletes `reports/report.md` and `reports/report.log` when that run is more than 10 days old.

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

The project has two **skills**. Each is a guide explaining how to do a task.

| Skill | What the guide covers |
|-------|----------------------|
| `testcases-guide` | Choosing important test cases and writing them using existing cases as examples |
| `autotests-guide` | Writing and reviewing automated tests using the project’s components, helpers, assertions, and cleanup |

The project also has two **agents**. They carry out tasks using these guides.

| Agent | What it does |
|-------|--------------|
| `testcases-agent` | Uses `testcases-guide` to propose test cases for the feature I request |
| `autotests-agent` | Reviews the cases I request using `testcases-guide`, then writes automated tests for the cases I select using `autotests-guide` |

Both agents follow the shared project rules.

### 1. Propose cases

Tell `testcases-agent` which feature and test type to cover. For example:

```text
/testcases-agent Propose important UI cases for searching people after a rename.
```

The agent shows cases in chat. I review them and choose which ones to keep.

### 2. Review cases

Tell `autotests-agent` which cases to review. Provide their IDs and file path, or paste them into the chat.

```text
/autotests-agent Review the test cases pasted below.
```

The agent checks that the steps are clear, the expected results can be verified, and test data can be cleaned up. It suggests fixes and waits for my decision.

### 3. Write automated tests

Tell `autotests-agent` which approved cases to automate.

```text
/autotests-agent Automate the cases I selected above.
```

After writing the tests, the agent shows the test command and asks whether to run it. It waits for my answer before starting the tests.

If I already requested a run in the original task, it can proceed without asking again:

```text
/autotests-agent Automate the selected cases and run the relevant suite.
```

I review the code and results. Cursor does the typing. I keep the final vote.

## Project structure

| Path | Purpose |
|------|---------|
| `testcases/` | Written test cases |
| `tests/ui/`, `tests/api/` | Automated tests |
| `components/` | UI page objects |
| `lib/` | Browser setup, waits, test data, API clients, and cleanup |
| `.cursor/rules/` | Shared project rules |
| `.cursor/skills/` | `testcases-guide` and `autotests-guide` |
| `.cursor/agents/` | `testcases-agent` and `autotests-agent` |
| `reports/` | Latest local report (`report.md`, `report.log`) |

## Limitations

- Tests cover selected behaviors in one local Twenty workspace.
- UI tests share one Chrome session and log in once.
- A full API run may hit HTTP `429`. Wait and rerun the failed file.
- Twenty updates may require changes to selectors, routes, and API expectations.
- GitHub Actions is not configured. Tests currently run locally.
- `reports/report.md` and `reports/report.log` are deleted if that run is more than 10 days old.
