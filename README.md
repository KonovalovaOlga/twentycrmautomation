# Twenty CRM — QA Automation Portfolio

This repository is my QA portfolio project built around [Twenty CRM](https://github.com/twentyhq/twenty), an open-source application.

It includes manual test cases, UI and API automation, and AI-assisted testing.

**I test software with the healthy suspicion it deserves.**

## 👩‍💻 About Me

Hi, I'm Olga! I'm a QA Engineer with 7+ years of experience testing web and mobile applications, including e-commerce, CRM, and digital marketing platforms.

I've worked on everything from reviewing requirements to release validation, including UI and API automation, testing integrations, business rules, and data consistency across systems.

Before moving into QA, I worked as a Civil Structural Engineer, where precision, complex technical documentation, and responsibility for the quality of the final result were part of my daily work.

📍 San Francisco Bay Area, CA\
🔗 [LinkedIn](https://www.linkedin.com/in/olgakonovalovaqa/)

## 🧰 Skills & Tools

| Area                                | Skills & Tools                                                            |
| ----------------------------------- | ------------------------------------------------------------------------- |
| **Test Automation**                 | JavaScript, Selenium WebDriver, Mocha, Playwright                         |
| **API Testing**                     | Postman, Swagger, REST APIs, JSON                                         |
| **Testing Methods**                 | Functional, Exploratory, Regression, Integration, E2E, API, Smoke Testing |
| **CI/CD**                           | GitLab CI/CD                                                              |
| **AI-Assisted Testing**             | OpenAI Codex, Cursor                                                      |
| **Test Management & Documentation** | Jira, TestRail, Confluence                                                |
| **Database**                        | SQL                                                                       |
| **Platforms**                       | Web, iOS, Android                                                         |
| **Operating Systems**               | Linux, macOS                                                              |

## 🧪 About This Project

Twenty CRM is the application under test.

I test record creation, editing, searching, deletion, API authentication, and relationships between records.

The project combines manual test design, UI and API automation, reusable test components, and AI-assisted workflows.

The goal is to check that features work as expected, including when users do something unexpected.

## Automation Stack

This repo automates a **local Twenty workspace** with Node.js **JavaScript**.

| Layer | In this repository |
| --- | --- |
| **UI** | Selenium WebDriver in Google Chrome, Mocha, `assert/strict` |
| **API** | HTTP against Twenty Core REST (`/rest/`), Mocha, `assert/strict` |
| **Data** | Synthetic QA records from `lib/testData.js` — no real customer data |
| **Config** | URLs and secrets from `.env` (see `.env.example`) |

Playwright is part of my broader toolkit. It is **not** the runner in this repository. There is no GitHub Actions (or other CI) pipeline here; tests run on a machine that can reach local Twenty.

Chrome is **headless** unless `HEADLESS=0`. Most UI tests share one Chrome session and log in once. Login, guest, and Member cases open a **fresh** session instead.

## Requirements

- Node.js 20 or newer and npm
- Google Chrome
- Docker with a local Twenty instance, image `twentycrm/twenty:v2.58.0`
- A dedicated QA user and a Twenty API key

Install Twenty using the [Docker Compose guide](https://docs.twenty.com/developers/self-host/capabilities/docker-compose). Pin the image to `twentycrm/twenty:v2.58.0`. Selectors, routes, and API expectations in this repository were checked against that version.

## Setup

Clone this repository, open its directory, and run:

```
npm install
cp .env.example .env
```

Fill in `.env`:

| Variable          | Value                                             |
| ----------------- | ------------------------------------------------- |
| `BASE_URL`        | Local Twenty URL, usually `http://localhost:3000` |
| `TWENTY_EMAIL`    | QA user email                                     |
| `TWENTY_PASSWORD` | QA user password                                  |
| `TWENTY_API_KEY`  | Key from Settings → Developers → API → Create key |

Save the API key when it appears. Twenty shows it once.

Keep `.env` out of Git. Your password does not need a public portfolio.

## Run Tests

Start Twenty and check that it opens in your browser.

```
npm run test:ui    # Selenium + Mocha in Chrome
npm run test:api   # HTTP API + Mocha
```

`npm test` runs the UI suite.

Mocha prints results in the terminal. Each UI or API run also writes `reports/report.md` and `reports/report.log` from that output.

`HEADLESS=0 npm run test:ui` shows Chrome. Before the suite starts, the same commands delete those report files if the run is more than 10 days old. `npm run prune:report` runs that check on its own.

Tests use synthetic QA data.

The UI cleanup test, `tc999`, removes leftover QA records. API tests delete their records during teardown.

Because leaving test data everywhere is a great way to create bugs nobody asked for.

## Test Coverage

| Type | Cases                     | Test Code        |
| ---- | ------------------------- | ---------------- |
| UI   | 50 cases, TC-001–TC-050   | `autotests/ui/`  |
| API  | 15 cases, API-001–API-015 | `autotests/api/` |

UI cases cover People, Companies, Opportunities, Dashboards, Campaigns, Tasks, Settings, login, roles, and navigation.

API cases cover creating and reading records, authentication errors, field selection, linked records, batches, duplicate emails, and deletion.

API paths and fields come from the local workspace OpenAPI schema at `/rest/open-api/core` and the [Twenty API documentation](https://docs.twenty.com/developers/extend/api).

## Project Navigation

| Start here | Link |
| --- | --- |
| UI cases by module | [testcases/Web/README.md](testcases/Web/README.md) |
| API cases by topic | [testcases/API_Testing/README.md](testcases/API_Testing/README.md) |
| How automated tests are laid out | [autotests/README.md](autotests/README.md) |
| Env template | [.env.example](.env.example) |
| Shared QA conventions | [testcases/00-docs/README.md](testcases/00-docs/README.md) |

## 🤖 Cursor Skills and Agents

**Skills** are guides. **Agents** follow those guides and the shared project rules.

| Skill | What the guide covers |
| --- | --- |
| `testcases-guide` | Choosing important UI or API cases and writing them from existing examples |
| `autotests-guide` | Writing, fixing, and reviewing Mocha UI and HTTP API tests |

| Agent | What it does |
| --- | --- |
| `testcases-agent` | Uses `testcases-guide` to propose cases for the feature I request. It does not edit files. |
| `testcases-review-agent` | Uses `testcases-guide` to review written cases for unclear steps and results. It does not edit files. |
| `autotests-agent` | Checks that selected cases are ready to automate (`testcases-guide`), then writes tests for the cases I choose (`autotests-guide`). Runs tests only if I ask. |
| `autotests-review-agent` | Uses `autotests-guide` to review selected automated tests against their cases. It does not edit files. |

### 1. Propose Cases

Tell `testcases-agent` which feature and test type to cover.

```
/testcases-agent Propose important UI cases for searching people after a rename.
```

The agent shows cases in chat. I choose which ones to keep.

### 2. Review Cases

```
/testcases-review-agent Review TC-001–TC-022 in testcases/Web/.
```

The agent reports unclear steps or expected results and waits for my decision.

### 3. Write Automated Tests

```
/autotests-agent Automate the cases I selected above.
```

After writing the tests, the agent shows the test command. It runs the suite only if I ask, including when that request was part of the original task.

```
/autotests-agent Automate the selected cases and run the relevant suite.
```

### 4. Review automated tests

```
/autotests-review-agent Review the Mocha tests for TC-001–TC-022 and API-001–API-015.
```

The agent reports locator, wait, and cleanup issues in chat. I decide what to change.

AI does the typing. I take responsibility for what it writes.

## 📁 Project Structure

| Path | Purpose |
| --- | --- |
| `testcases/` | Written test cases |
| `autotests/ui/`, `autotests/api/` | Automated tests |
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

- Tests cover **selected** behaviors in **one local** Twenty workspace (Docker), not every Twenty feature or hosted cloud workspace.
- UI tests share one Chrome session and log in once, except login / guest / Member cases that need a fresh session.
- A full API run may hit HTTP `429`. Wait and rerun the failed file.
- Twenty updates may require changes to selectors, routes, and API expectations.
- GitHub Actions is not configured. Tests currently run locally.
- `reports/report.md` and `reports/report.log` are written from the latest local Mocha runs. They are deleted if that run is more than 10 days old. A missing or invalid date is kept, with a warning.
