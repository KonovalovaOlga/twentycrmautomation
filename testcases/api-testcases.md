# API test cases Twenty CRM

UI cases stay in [testcases.md](testcases.md). This file is only HTTP API.

## Where the API comes from

We do **not** invent endpoints. Twenty generates Core REST from the workspace schema.

- Docs: [APIs](https://docs.twenty.com/developers/extend/api)
- Local base: same `BASE_URL` as UI (`http://localhost:3000`)
- Core REST: `/rest/` — people, companies, opportunities
- Auth: header `Authorization: Bearer <API key>`
- Key: Twenty **Settings → Developers → API → Create key**. Shown once. Put only in `.env` as `TWENTY_API_KEY`
- Field names: workspace OpenAPI after the key exists (`/rest/open-api/core`). Do not guess payloads.

Playground for the same API: Settings → Developers → API.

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
| API-011 | Batch of 61 people is one complete write (docs say max 60) |
| API-012 | Duplicate email is rejected |
| API-013 | DELETE then GET by id does not return the person |
| API-014 | Opportunity remains after its company is deleted |
| API-015 | Person remains and loses the company link when the company is deleted |
| API-016 | Filter by a deleted company returns no people |

Exact status codes and field shapes are confirmed on the local instance against OpenAPI. Tests that create records delete them afterwards.

## Create and read

API-001: Twenty CRM > People > POST creates a person and GET returns the same data

**Steps to reproduce**

1. POST `/rest/people` with a unique QA name (and other required fields from OpenAPI)
2. Check the create response status and the returned `id`
3. GET `/rest/people/{id}`
4. Compare GET fields with the POST body (name, and email if sent)
5. Delete the person

**Expected result**

POST succeeds (201 or 200 — confirm locally). GET is **200**. The person `id` is stable. Name (and email if we sent it) match the request, in the shape documented for Person.

API-002: Twenty CRM > Companies > POST creates a company and GET returns the same data

**Steps to reproduce**

1. POST `/rest/companies` with a unique QA company name (required fields from OpenAPI)
2. Check the create response status and the returned `id`
3. GET `/rest/companies/{id}`
4. Compare GET fields with the POST body
5. Delete the company

**Expected result**

POST succeeds. GET is **200**. The company `id` is stable. Name matches the request, in the shape documented for Company.

API-003: Twenty CRM > Opportunities > POST creates an opportunity and GET returns the same data

**Steps to reproduce**

1. POST `/rest/opportunities` with a unique QA name (required fields from OpenAPI, including stage if it is required)
2. Check the create response status and the returned `id`
3. GET `/rest/opportunities/{id}`
4. Compare GET fields with the POST body (name, stage if sent)
5. Delete the opportunity

**Expected result**

POST succeeds. GET is **200**. The opportunity `id` is stable. Name (and stage if we sent it) match the request, in the shape documented for Opportunity.

## Auth and errors

API-004: Twenty CRM > Core REST > Request without an API key is rejected

**Steps to reproduce**

1. Send `GET /rest/people` with **no** `Authorization` header
2. Check status and that the body has no person list

**Expected result**

Status **403** on this local instance (missing header). No person list in the body.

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

Status **400**. Docs: unknown fields, or fields the role cannot read, return 400.

## Contract and relations

API-008: Twenty CRM > People list > `fields` returns only the requested fields

**Steps to reproduce**

1. Create a QA person (needed so the list is not empty)
2. Send `GET /rest/people?fields=id,name`
3. Pick that person in the response
4. Delete the QA person

**Expected result**

Status **200**. Each row has `id` and `name`. Extra business fields such as emails are **not** in the row (`id` is always returned per docs).

API-009: Twenty CRM > Person > Company relation at `depth=0` vs `depth=1`

**Steps to reproduce**

1. Create a QA company
2. Create a QA person linked to that company (`companyId` or the field from OpenAPI)
3. `GET /rest/people/{id}?depth=0`
4. `GET /rest/people/{id}?depth=1` (include the company field in `fields` if required)
5. Delete the person, then the company

**Expected result**

`depth=0`: join column (`companyId`) is present, nested company object is not.  
`depth=1`: company relation is expanded and the linked company id/name match what we created.

## Batch and uniqueness

API-010: Twenty CRM > People > Batch create writes both records

**Steps to reproduce**

1. Send one batch create with **two** QA people (different names)
2. `GET` each returned id
3. Delete both people

**Expected result**

Batch status is success (201 or 200 — confirm locally). Both ids exist on GET. Names match the request.

API-011: Twenty CRM > People > Batch of 61 people is one complete write

**Steps to reproduce**

1. Send one batch create with **61** QA people (docs list a max of 60 per call)
2. Check status and how many records came back
3. Delete every id from the response

**Expected result**

On this local instance the call is **201** and returns **61** people (not a partial batch). Docs still say max 60 — the test records the real behavior.

API-012: Twenty CRM > People > Second person with the same email is rejected

**Steps to reproduce**

1. POST a QA person with a unique email
2. POST a **second** person with a different name and the **same** email
3. Check the second response
4. GET/filter people by that email
5. Delete the first person (and the second if it was created)

**Expected result**

Second POST is an error (not 2xx). Only **one** person has that email.

## Delete

API-013: Twenty CRM > People > GET by id after DELETE does not return the person

**Steps to reproduce**

1. POST a QA person and keep the id
2. DELETE `/rest/people/{id}`
3. GET `/rest/people/{id}`

**Expected result**

DELETE succeeds. GET after delete is **404** (or the person is marked deleted and not returned as a live record — confirm on local Core REST; do not assume UI trash behavior).

API-014: Twenty CRM > Opportunities > An opportunity remains after its company is deleted

**Steps to reproduce**

1. Create a QA company and a QA opportunity linked to it.
2. Get the opportunity by ID and confirm it is linked to the company.
3. Delete the company by ID.
4. Get the opportunity by the same ID.

**Expected result**

The company DELETE succeeds. The opportunity GET returns `200` and the same ID.

**Cleanup**

Delete the QA opportunity and the QA company if either still exists.

API-015: Twenty CRM > People > A person remains and loses the company link when the company is deleted

**Steps to reproduce**

1. Create a QA company and a QA person linked to it.
2. Get the person by ID and confirm the company link.
3. Delete the company by ID.
4. Get the person by the same ID.

**Expected result**

The company DELETE succeeds. The person GET returns `200` and the same ID. The person has no company link.

**Cleanup**

Delete the QA person and the QA company if either still exists.

API-016: Twenty CRM > People list > Filtering by a deleted company returns no people

**Steps to reproduce**

1. Create a QA company and a QA person linked to it.
2. Filter the people list by the company ID. Confirm the QA person is in the results.
3. Delete the company by ID.
4. Repeat the same filter request.

**Expected result**

The company DELETE succeeds. The repeated filter request returns `200` and an empty list.

**Cleanup**

Delete the QA person and the QA company if either still exists.

Note (API-014–016): Standard person and opportunity `company` uses `onDelete` SET_NULL (`companyId`) — **Verify locally** on `/rest/open-api/core`. CASCADE would delete the linked records. RESTRICT would reject company DELETE. For API-016, an empty filter and a missing person means the person was deleted, not unlinked.
