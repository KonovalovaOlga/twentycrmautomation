# Core REST Reference (Twenty CRM)

## Where the API comes from

Twenty generates Core REST from the workspace schema. This project calls it under `/rest/`.

| Topic | Value |
|--------|--------|
| Base URL | Same as UI (`BASE_URL`, usually `http://localhost:3000`) |
| Resources used here | `/rest/people`, `/rest/companies`, `/rest/opportunities`, `/rest/batch/people` |
| Auth | Header `Authorization: Bearer <API key>` |
| API key | **Settings → Developers → API → Create key** (shown once; store in `.env` as `TWENTY_API_KEY`) |
| Playground | **Settings → Developers → API** |

HTTP statuses below were checked on this project’s local workspace (OpenAPI plus live calls): create **201**, GET **200**, DELETE **200**, no `Authorization` on list **403**, invalid key **401**, missing person by id **404**, bad `fields` **400**, duplicate `primaryEmail` **400**.

---

## QA data (aligned with UI)

Same prefixes and `{suffix}` rules as [`docs/QA_Data_and_UI_Conventions.md`](../00-docs/QA_Data_and_UI_Conventions.md) and `lib/testData.js`.

| Object | Prefix | API name fields |
|--------|--------|-----------------|
| Person | `QA Person` | `name.firstName` + `name.lastName` (see below) |
| Company | `QA Company` | `name` (single string) |
| Opportunity | `QA Opp` | `name`; `stage` (enum, e.g. `NEW`) |

Person email: `qa.person.{suffix}@example.com`.

---

## Display names and request bodies

Substitute a unique `{suffix}`. When the UI case uses a label word after the prefix (`Old`, `Link`, `Search`, …), that word is **`{label}`** below.

**Person body** — `POST /rest/people` (and each element of `POST /rest/batch/people`):

```json
{
  "name": {
    "firstName": "QA Person",
    "lastName": "{label} {suffix}"
  },
  "emails": {
    "primaryEmail": "qa.person.{suffix}@example.com"
  }
}
```

If the case has no `{label}` (only `QA Person {suffix}` in UI), set `"lastName": "{suffix}"` only.

Add `"companyId": "{uuid}"` when the case links a company.

**Company body** — `POST /rest/companies`:

```json
{
  "name": "QA Company {label} {suffix}"
}
```

For a name without a label word, use `"name": "QA Company {suffix}"`.

**Opportunity body** — `POST /rest/opportunities`:

```json
{
  "name": "QA Opp {label} {suffix}",
  "stage": "NEW"
}
```

Add `"companyId": "{uuid}"` when the case links a company. UI **Stage** labels (e.g. **New**) map to REST enum values (e.g. `NEW`) on your workspace schema; confirm in OpenAPI if you change pipeline.

**Reading IDs:** Successful POST responses include the new record `id` in JSON (often under a `data` object). Use that `id` for GET, DELETE, and filters.

**Related UI:** Duplicate email **TC-011**; person–company link/unlink **TC-008**; API **API-014** / **API-015** when the company is deleted via API instead of UI.

---
