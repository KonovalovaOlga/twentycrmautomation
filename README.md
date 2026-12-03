# Twenty CRM — QA Automation Portfolio

I designed and automated UI and REST API tests for [Twenty CRM](https://github.com/twentyhq/twenty), an open-source CRM. The suite covers how users create, find, and update records, and what happens when records are duplicated or their relationships change.

I test software with the healthy suspicion it deserves.

## Start here

| Example | What it shows |
| --- | --- |
| [UI · Search after renaming a contact](autotests/ui/tc005-search-after-rename.test.js) | Selenium verifies that the contact is searchable by its new name. Run it with `npm run test:one -- autotests/ui/tc005-search-after-rename.test.js`. |
| [API · Delete a company linked to a deal](autotests/api/api013-opportunity-after-company-delete.test.js) | The test verifies that the deal survives and its company link is cleared. |
| [Published run report](reports/report.md) | Latest Mocha run on Twenty v2.58.0. Counts and failures are taken from that report. |
| [Defects found by automation](bug-reports/README.md) | Two documented defects: [BUG-001](bug-reports/BUG-001-people-merge-panel-does-not-open.md) merge panel does not open; [BUG-002](bug-reports/BUG-002-task-linked-company-missing.md) linked company missing on the task. |

## About Me

Hi, I'm Olga! I'm a QA Engineer with 7+ years of experience testing web and mobile applications, including e-commerce, CRM, and digital marketing platforms.

I've worked on everything from reviewing requirements to release validation, including UI and API automation, testing integrations, business rules, and data consistency across systems.

Before moving into QA, I worked as a Civil Structural Engineer, where precision, complex technical documentation, and responsibility for the quality of the final result were part of my daily work.

San Francisco Bay Area, CA · [LinkedIn](https://www.linkedin.com/in/olgakonovalovaqa/)

My toolkit includes JavaScript, Selenium WebDriver, Mocha, Playwright, Postman, Swagger, SQL, and GitLab CI/CD. I've worked with Jira, TestRail, and Confluence, and I use Cursor and OpenAI Codex to assist with test design and automation.

## Quick Start

This project uses JavaScript and Mocha, with Selenium WebDriver for Chrome UI tests and HTTP requests against the Twenty Core REST API for API tests.

1. Install Node.js 20 or later, npm, Google Chrome, and Docker.
2. Start a dedicated local Twenty workspace using the [Docker Compose guide](https://docs.twenty.com/developers/self-host/capabilities/docker-compose). Pin the image to `twentycrm/twenty:v2.58.0`.
3. Clone this repository and install its dependencies.

   ```bash
   git clone https://github.com/KonovalovaOlga/twentycrmautomation.git
   cd twentycrmautomation
   npm ci
   cp .env.example .env
   ```

4. Fill in [the environment variables](.env.example) for your test workspace.

   | Variable | Value |
   | --- | --- |
   | `BASE_URL` | Your local Twenty URL, usually `http://localhost:3000`. |
   | `TWENTY_EMAIL` and `TWENTY_PASSWORD` | Credentials for your dedicated QA user. |
   | `TWENTY_API_KEY` | A key from **Settings → Developers → API → Create key**. Save it when Twenty displays it. Required for API tests **and** for leftover cleanup after a UI run (`mochaHooks` deletes QA records over REST). |
   | `TWENTY_METADATA_FIELD_ID` | Optional. TC-028: the `id` of a required relation field (`isNullable: false`) from **Settings → Data model**. The case skips if this is empty. |
   | `TWENTY_DASHBOARD_PAGINATION_URL` | Optional. TC-029: path to a prepared dashboard other than **My First Dashboard**, with a company list widget, **page size 5**, and six companies that match its filters. Example: `/object/dashboard/{dashboardUuid}`. The case skips if this is empty. **Next** is the expected result on that widget, not a setup step. |
   | `TWENTY_DASHBOARD_PAGINATION_COMPANIES` | Optional. TC-029: six company names in widget order, comma-separated. Page 1 is the first five; page 2 is the sixth. Required when the dashboard URL is set. |
   | `TWENTY_MEMBER_EMAIL` and `TWENTY_MEMBER_PASSWORD` | Optional. Member account for TC-039–TC-041. Those three cases skip if either value is empty. |

5. Create the two QA roles in **Settings → Members**. The first workspace user is **Admin**: set that profile name to **Admin QA** and put the account in `TWENTY_EMAIL` / `TWENTY_PASSWORD`. Then invite a second user with role **Member**, complete signup, set the profile name to **Member QA**, and put that account in `TWENTY_MEMBER_EMAIL` / `TWENTY_MEMBER_PASSWORD`. Keep at least one **Admin**. Member cases (TC-039–TC-041) skip if the Member credentials are missing.

6. Run a single UI example, or either suite.

   ```bash
   npm run test:one -- autotests/ui/tc005-search-after-rename.test.js
   npm run test:ui
   npm run test:api
   ```

`npm test` runs the UI suite. Chrome runs headless by default. Use `HEADLESS=0 npm run test:ui` to watch the browser. Mocha prints results in the terminal and writes `reports/report.md` and `reports/report.log`. A one-file command is recorded as a targeted rerun and does not replace the full-run counts. Keep `.env` out of Git.

With only Admin credentials and `TWENTY_API_KEY`, Mocha marks **6 UI cases `pending`**: [TC-028](testcases/Web/README.md) needs `TWENTY_METADATA_FIELD_ID`, [TC-029](testcases/Web/Dashboards/Dashboards_Custom_Component.md) needs `TWENTY_DASHBOARD_PAGINATION_URL`, [TC-039–TC-041](testcases/Web/User_Roles/Member_Access.md) need `TWENTY_MEMBER_EMAIL` / `TWENTY_MEMBER_PASSWORD`, and [TC-053](testcases/Web/Custom_Objects/Custom_Object_Task_Relation.md) needs `TWENTY_CUSTOM_OBJECT_PATH` and `TWENTY_CUSTOM_OBJECT_RECORD_NAME`. Fill those optional variables to run them.

## Test Coverage

| Suite | Scenarios | Coverage |
| --- | --- | --- |
| UI | 53 · TC-001–TC-053 | People, Companies, Opportunities, Dashboards, Campaigns, Tasks, Settings, login, roles, navigation, and custom objects. |
| API | 15 · API-001–API-015 | Record creation and retrieval, authentication errors, field selection, linked records, batch creation, duplicate emails, and deletion. |

| Risk | What the test checks | Case catalog | Code |
| --- | --- | --- | --- |
| Search results go stale after a rename | The new name finds the contact and the old name no longer returns it. | [UI · TC-005, TC-006](testcases/Web/README.md) | [New name](autotests/ui/tc005-search-after-rename.test.js) · [Old name](autotests/ui/tc006-search-old-name-after-rename.test.js) |
| Duplicate contacts pollute the CRM | The API rejects the duplicate email and the original contact is the only matching record. | [API · API-011](testcases/API_Testing/README.md) | [Duplicate email](autotests/api/api011-duplicate-email.test.js) |
| Deleting a company affects a linked deal | The deal remains available and its company link is cleared. | [API · API-013](testcases/API_Testing/README.md) | [Linked deal](autotests/api/api013-opportunity-after-company-delete.test.js) |

I use UI tests for behavior users see, such as search results, and API tests for rules that can be checked directly against stored records. The API suite follows the workspace OpenAPI schema at `/rest/open-api/core`.

## Project Structure

| Path | Purpose |
| --- | --- |
| [`testcases/`](testcases/) | Written scenarios and [shared QA conventions](testcases/00-docs/README.md). |
| [`autotests/`](autotests/) | Mocha suites for [UI](autotests/ui/) and [API](autotests/api/) checks. |
| [`bug-reports/`](bug-reports/) | Completed product defects found by automation. |
| [`components/`](components/) | Page objects for interacting with the UI. |
| [`lib/`](lib/) | Browser setup, waits, synthetic test data, API clients, and cleanup. |
| [`config/`](config/) | Environment loading and base URL configuration. |
| [`scripts/`](scripts/) | Mocha reporting, log sanitization, and report retention. |
| [`.cursor/`](.cursor/) | Project rules, guides, and agents for AI-assisted test design and review. |

I use Cursor to propose test cases and review automation. I choose which risks to cover, check the generated tests against the expected behavior, and decide which changes to keep.

## Run Notes

- The suites target one dedicated local workspace on Twenty v2.58.0. Both suites currently run locally.
- Most UI tests share one Chrome session. Login, guest, and Member scenarios open fresh sessions.
- Tests delete records they create by id. After the suite, leftover records from this run are removed by those ids, then by this run's unique label. Records that are already gone are ignored. Other leftover-cleanup failures are printed after the suite and listed in the report; they are not product cases. Use a dedicated test workspace.
- A full API run can hit HTTP 429. If that happens, wait before rerunning the affected test file.
- Failed UI tests write a screenshot under `test-results/screenshots/` before teardown. That folder is gitignored. Approved evidence for a bug report is copied to `bug-reports/assets/`.
- The report scripts prune local run reports older than 10 days.
