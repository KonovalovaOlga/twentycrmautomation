# API test cases Twenty CRM

UI cases stay in [testcases.md](testcases.md). This file is only HTTP API.

## Where the API comes from

We do **not** invent endpoints. Twenty generates Core REST from the workspace schema.

- Docs: [APIs](https://docs.twenty.com/developers/extend/api)
- Local base: same `BASE_URL` as UI (`http://localhost:3000`)
- Core REST: `/rest/` — people, companies, opportunities. OpenAPI path keys are `/people`, `/companies`, `/opportunities`, `/batch/people` (call them under `/rest/`)
- Auth: header `Authorization: Bearer <API key>`
- Key: Twenty **Settings → Developers → API → Create key**. Shown once. Put only in `.env` as `TWENTY_API_KEY`
- Field names: workspace OpenAPI after the key exists (`/rest/open-api/core`)

Playground for the same API: Settings → Developers → API.

Statuses used below were confirmed on this local instance (OpenAPI plus calls): POST create **201**, GET **200**, DELETE **200**, missing `Authorization` **403**, garbage key **401**, missing person GET **404**, unknown `fields` **400**, duplicate email **400**.

## QA data

Use the same prefixes as UI (`lib/testData.js`): `QA Person`, `QA Company`, `QA Opp`. Give every name and email a unique suffix for this run. Person email is `qa.person.{suffix}@example.com`. Cleanup deletes by returned `id`; leftover UI cleanup also matches those prefixes.

## Request bodies

Cases below say **Person body**, **Company body**, or **Opportunity body**. Substitute a unique `{suffix}` (and `{label}` when the case creates more than one record of the same type).

**Person body** (`POST /rest/people`, and each item in `POST /rest/batch/people`):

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

When the case links a company, add `"companyId": "{companyId}"` to that Person body.

**Company body** (`POST /rest/companies`):

```json
{
  "name": "QA Company {label} {suffix}"
}
```

**Opportunity body** (`POST /rest/opportunities`):

```json
{
  "name": "QA Opp {label} {suffix}",
  "stage": "NEW"
}
```

When the case links a company, add `"companyId": "{companyId}"` to that Opportunity body.

## Coverage overview

| ID | What we check |
|----|----------------|
| API-001 | POST person, GET matches what we sent |
| API-002 | POST company, GET matches what we sent |
| API-003 | POST opportunity, GET matches what we sent |
| API-004 | No API key → 403 |
| API-005 | Garbage API key → 401 |
| API-006 | GET missing person id → 404 |
| API-007 | Unknown `fields` name → 400 |
| API-008 | `fields` returns only requested data |
| API-009 | Person–company: `depth=0` vs `depth=1` |
| API-010 | Batch create two people in one call |
| API-011 | Duplicate email is rejected |
| API-012 | DELETE then GET by id does not return the person |
| API-013 | Opportunity remains after its company is deleted |
| API-014 | Person remains and loses the company link when the company is deleted |
| API-015 | Filter by a deleted company returns no live people |

## Cleanup

Cases that create records must delete them by id even if a check fails. Delete people before companies when both exist. If company DELETE already succeeded, only delete leftover people or opportunities.

## Create and read

API-001: Twenty CRM > People > POST creates a person and GET returns the same data

**Steps to reproduce**

1. `POST /rest/people` with a **Person body**
2. Check the status and keep `id`
3. `GET /rest/people/{id}?fields=id,name,emails`
4. Compare GET `name` and `emails.primaryEmail` with the POST body

**Expected result**

POST is **201**. GET is **200**. The `id` is unchanged. Name and primary email match the request.

API-002: Twenty CRM > Companies > POST creates a company and GET returns the same data

**Steps to reproduce**

1. `POST /rest/companies` with a **Company body**
2. Check the status and keep `id`
3. `GET /rest/companies/{id}?fields=id,name`
4. Compare GET `name` with the POST body

**Expected result**

POST is **201**. GET is **200**. The `id` is unchanged. Name matches the request.

API-003: Twenty CRM > Opportunities > POST creates an opportunity and GET returns the same data

**Steps to reproduce**

1. `POST /rest/opportunities` with an **Opportunity body**
2. Check the status and keep `id`
3. `GET /rest/opportunities/{id}?fields=id,name,stage`
4. Compare GET `name` and `stage` with the POST body

**Expected result**

POST is **201**. GET is **200**. The `id` is unchanged. Name and stage match the request.

## Auth and errors

API-004: Twenty CRM > Core REST > Request without an API key is rejected

**Steps to reproduce**

1. Send `GET /rest/people` with **no** `Authorization` header
2. Check status and that the body has no person list

**Expected result**

Status **403**. No person list in the body.

API-005: Twenty CRM > Core REST > Request with a garbage API key is rejected

**Steps to reproduce**

1. Send `GET /rest/people` with `Authorization: Bearer` plus a random string that is not a real key
2. Check status and that the body has no person list

**Expected result**

Status **401**. No records are returned.

API-006: Twenty CRM > People > GET by a person id that does not exist

**Steps to reproduce**

1. Send `GET /rest/people/{id}` with a well-formed UUID that no person uses
2. Check status

**Expected result**

Status **404**. The body is an error, not a person.

API-007: Twenty CRM > People list > Unknown name in `fields` is rejected

**Steps to reproduce**

1. Send `GET /rest/people?fields=id,thisFieldDoesNotExist` with a valid API key
2. Check status

**Expected result**

Status **400**.

## Contract and relations

API-008: Twenty CRM > People list > `fields` returns only the requested fields

**Steps to reproduce**

1. `POST /rest/people` with a **Person body**
2. `GET /rest/people?fields=id,name&filter=id[eq]:"{id}"`
3. Pick that person in the response

**Expected result**

Status **200**. That person’s object keys are only `id` and `name`. `emails` is not present.

API-009: Twenty CRM > Person > Company relation at `depth=0` vs `depth=1`

**Steps to reproduce**

1. `POST /rest/companies` with a **Company body**; keep `companyId`
2. `POST /rest/people` with a **Person body** plus that `companyId`
3. `GET /rest/people/{id}?depth=0&fields=id,name,company`
4. `GET /rest/people/{id}?depth=1&fields=id,name,company`

**Expected result**

Both GETs are **200**. At `depth=0`, `companyId` equals the created company id and nested `company` is absent. At `depth=1`, `company.id` and `company.name` match the company you created.

## Batch and uniqueness

API-010: Twenty CRM > People > Batch create writes both records

**Steps to reproduce**

1. `POST /rest/batch/people` with a JSON array of two **Person bodies** (different unique `lastName` and `primaryEmail`)
2. Check status and both returned ids
3. `GET /rest/people/{id}?fields=id,name` for each id

**Expected result**

POST is **201**. Both GET calls are **200**. Names match the request.

API-011: Twenty CRM > People > Second person with the same email is rejected

**Steps to reproduce**

1. `POST /rest/people` with a **Person body**
2. `POST /rest/people` with a **Person body** that has a different `lastName` and the **same** `emails.primaryEmail`
3. Check the second status
4. `GET /rest/people?filter=emails.primaryEmail[eq]:"{email}"&fields=id,emails`

**Expected result**

First POST is **201**. Second POST is **400** and does not return a new person `id`. The filter GET is **200** and returns exactly one person (the first id).

## Delete

API-012: Twenty CRM > People > GET by id after DELETE does not return the person

**Steps to reproduce**

1. `POST /rest/people` with a **Person body**; keep the id
2. `DELETE /rest/people/{id}`
3. `GET /rest/people/{id}`

**Expected result**

DELETE is **200**. GET is **404**. The body is an error, not a person.

API-013: Twenty CRM > Opportunities > An opportunity remains after its company is deleted

**Steps to reproduce**

1. `POST /rest/companies` with a **Company body**; keep `companyId`
2. `POST /rest/opportunities` with an **Opportunity body** plus that `companyId`
3. `GET /rest/opportunities/{id}?depth=0&fields=id,name,company` and confirm `companyId`
4. `DELETE /rest/companies/{companyId}`
5. `GET /rest/opportunities/{id}?fields=id,name`

**Expected result**

Company DELETE is **200**. Opportunity GET is **200** with the same id. This case does not check `companyId` after the delete (that check is API-014 for people).

API-014: Twenty CRM > People > A person remains and loses the company link when the company is deleted

**Steps to reproduce**

1. `POST /rest/companies` with a **Company body**; keep `companyId`
2. `POST /rest/people` with a **Person body** plus that `companyId`
3. `GET /rest/people/{id}?depth=0&fields=id,name,company` and confirm `companyId`
4. `DELETE /rest/companies/{companyId}`
5. `GET /rest/people/{id}?depth=0&fields=id,name,company`

**Expected result**

Company DELETE is **200**. Person GET is **200** with the same id. `companyId` is `null`.

API-015: Twenty CRM > People list > Filtering by a deleted company returns no live people

**Steps to reproduce**

1. `POST /rest/companies` with a **Company body**; keep `companyId`
2. `POST /rest/people` with a **Person body** plus that `companyId`; keep person `id`
3. `GET /rest/people?filter=companyId[eq]:"{companyId}"&fields=id,name` and confirm the person is in the list
4. `DELETE /rest/companies/{companyId}`
5. Repeat the same filter GET
6. `GET /rest/people/{id}?depth=0&fields=id,name,company`

**Expected result**

Company DELETE is **200**. The second filter GET is **200** and the list is empty. Person GET is **200**: the person still exists and `companyId` is `null`.

## Notes

Person and opportunity `company` use join `companyId`. Local OpenAPI includes `companyId` on Person and Opportunity. If company DELETE is not 200, do not treat an empty people filter as proof the person was unlinked.

- **Verify locally:** OpenAPI for `GET /people/{id}` lists **200, 400, 401**. This workspace returns **404** for a missing id (API-006 / API-012).
- **Verify locally:** OpenAPI for `GET /people` lists **401** for auth errors. This workspace returns **403** with no `Authorization` header and **401** with a garbage key.
- **Verify locally:** whether opportunity `companyId` is also `null` after company DELETE. API-013 only requires the opportunity to remain.
