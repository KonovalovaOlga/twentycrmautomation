# Twenty CRM test cases

Manual UI and HTTP API cases for this QA portfolio. Automated coverage lives in `autotests/ui/` and `autotests/api/`.

---

## Layout

| Path | Contents |
|------|----------|
| [`Web/`](Web/README.md) | UI cases **TC-001–TC-053** by module |
| [`API_Testing/`](API_Testing/README.md) | API cases **API-001–API-015** by topic |
| [`00-docs/`](00-docs/README.md) | Cross-cutting conventions (`QA_Data_and_UI_Conventions.md`) |
| [`API_Testing/Core_REST_Reference.md`](API_Testing/Core_REST_Reference.md) | Base URL, auth, request bodies |

---

## Coverage

| Type | Count | ID range |
|------|-------|----------|
| UI | 53 | TC-001 – TC-053 |
| API | 15 | API-001 – API-015 |

---

## Execution

- **UI:** Local Twenty at `BASE_URL`, QA user from `.env`, Chrome for manual checks.
- **API:** `TWENTY_API_KEY`, Core REST under `/rest/`.

### Assumed workspace (fixed expectations)

All cases target this setup unless a case adds its own **Preconditions**:

| Topic | Value |
|--------|--------|
| Twenty | **v2.58** on Docker, `BASE_URL` `http://localhost:3000` |
| QA users | **Admin:** `TWENTY_EMAIL` (**Admin QA**); **Member:** `TWENTY_MEMBER_EMAIL` (**Member QA**, TC-039–TC-041) |
| Opportunity pipeline | Stages **New** and **Screening** (UI labels; API `NEW`) |
| Opportunity amount | Default currency **USD**; Experience number format `1,234.56`; amount decimals **0** where a case uses amount UI (TC-025) |
| Dashboard | **My First Dashboard** with **Deals by Company** and **Deals created this month** (TC-019, TC-020) |
| Company Address default | **Portugal** (TC-052; automation sets and restores this default) |
| QA Projects | Object **QA Projects**, **Next Steps** → Tasks, row **QA Project A** (TC-053) |
| HTTP (Core REST) | Create **201**, GET **200**, DELETE **200**, no auth **403**, bad key **401**, missing id **404**, bad `fields` **400**, duplicate email **400** |

Case format: scope, table of contents, metadata, **Steps and Results** table. Expectations are assertable on this workspace — no “verify on your instance” footnotes.