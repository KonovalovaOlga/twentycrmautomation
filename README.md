# Twenty CRM — QA Automation Portfolio

Hi, I'm Olga! I'm a QA Engineer with 7+ years of experience testing web and mobile applications, including e-commerce, CRM, and digital marketing platforms.

I've worked on everything from reviewing requirements to release validation, including UI and API automation, testing integrations, business rules, and data consistency across systems.

Before moving into QA, I worked as a Civil Structural Engineer, where precision, complex technical documentation, and responsibility for the quality of the final result were part of my daily work.

📍 San Francisco Bay Area, CA\
🔗 [LinkedIn](https://www.linkedin.com/in/olgakonovalovaqa/)

This repository is my QA portfolio project built around [Twenty CRM](https://github.com/twentyhq/twenty), an open-source application.

It includes manual test cases, UI and API automation, and AI-assisted testing.

**I test software with the healthy suspicion it deserves.**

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
- Docker with a local Twenty instance
- A dedicated QA user and a Twenty API key

Install Twenty using the [Docker Compose guide](https://docs.twenty.com/developers/self-host/capabilities/docker-compose).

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

Mocha prints results in the terminal.

`HEADLESS=0 npm run test:ui` shows Chrome. `npm run prune:report` deletes `reports/report.md` and `reports/report.log` when that run is more than 10 days old.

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

The project has two **skills**. Each is a guide explaining how to do a task.

| Skill             | What the Guide Covers                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------------------ |
| `testcases-guide` | Choosing important test cases and writing them using existing cases as examples                        |
| `autotests-guide` | Writing and reviewing automated tests using the project's components, helpers, assertions, and cleanup |

The project also has two **agents**. They carry out tasks using these guides.

| Agent             | What It Does                                                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `testcases-agent` | Uses `testcases-guide` to propose test cases for the feature I request                                                          |
| `autotests-agent` | Reviews the cases I request using `testcases-guide`, then writes automated tests for the cases I select using `autotests-guide` |

Both agents follow the shared project rules.

### 1. Propose Cases

Tell `testcases-agent` which feature and test type to cover.

For example:

```
/testcases-agent Propose important UI cases for searching people after a rename.
```

The agent shows cases in chat. I review them and choose which ones to keep.

### 2. Review Cases

Tell `autotests-agent` which cases to review. Provide their IDs and file path, or paste them into the chat.

```
/autotests-agent Review the test cases pasted below.
```

The agent checks that the steps are clear, the expected results can be verified, and test data can be cleaned up.

It suggests fixes and waits for my decision.

### 3. Write Automated Tests

Tell `autotests-agent` which approved cases to automate.

```
/autotests-agent Automate the cases I selected above.
```

After writing the tests, the agent shows the test command and asks whether to run it.

It waits for my answer before starting the tests.

If I already requested a run in the original task, it can proceed without asking again:

```
/autotests-agent Automate the selected cases and run the relevant suite.
```

I review the code and results.

AI does the typing. I take responsibility for what it writes.

## 📁 Project Structure

| Path                              | Purpose                                                   |
| --------------------------------- | --------------------------------------------------------- |
| `testcases/`                      | Written test cases                                        |
| `autotests/ui/`, `autotests/api/` | Automated tests                                           |
| `components/`                     | UI page objects                                           |
| `lib/`                            | Browser setup, waits, test data, API clients, and cleanup |
| `.cursor/rules/`                  | Shared project rules                                      |
| `.cursor/skills/`                 | `testcases-guide` and `autotests-guide`                   |
| `.cursor/agents/`                 | `testcases-agent` and `autotests-agent`                   |
| `reports/`                        | Latest local report (`report.md`, `report.log`)           |

## Limitations

- Tests cover **selected** behaviors in **one local** Twenty workspace (Docker), not every Twenty feature or hosted cloud workspace.
- UI tests share one Chrome session and log in once, except login / guest / Member cases that need a fresh session.
- A full API run may hit HTTP `429`. Wait and rerun the failed file.
- Twenty updates may require changes to selectors, routes, and API expectations.
- GitHub Actions is not configured. Tests currently run locally.
- `reports/report.md` and `reports/report.log` are deleted if that run is more than 10 days old.
