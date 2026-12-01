# POST Create and Read

---

## Scope

POST `/rest/people`, `/companies`, `/opportunities` and GET by id.

---

### Out of Scope

Metadata API; UI flows in `Web/`.

---

## Table of Contents

- [API-001 People > POST create and GET return matching name and email](#api-001-people--post-create-and-get-return-matching-name-and-email)
- [API-002 Companies > POST create and GET return matching name](#api-002-companies--post-create-and-get-return-matching-name)
- [API-003 Opportunities > POST create and GET return matching name and stage](#api-003-opportunities--post-create-and-get-return-matching-name-and-stage)

---

## API-001 People > POST create and GET return matching name and email

**Priority:** High
**Type:** API / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | `POST /rest/people` with a **Person body** for a unique `{label}`. | HTTP **201**. |
| 2 | Read `id` from the POST response. | A person `id` is present in the response JSON. |
| 3 | `GET /rest/people/{id}?fields=id,name,emails` | HTTP **200**. |
| 4 | Compare `id`, `name.firstName`, `name.lastName`, `emails.primaryEmail` with the POST body. | All match the request. |

---

## API-002 Companies > POST create and GET return matching name

**Priority:** High
**Type:** API / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | `POST /rest/companies` with a **Company body**. | HTTP **201**. |
| 2 | Read `id` from the POST response. | A company `id` is present. |
| 3 | `GET /rest/companies/{id}?fields=id,name` | HTTP **200**. |
| 4 | Compare `id` and `name` with the request. | Both match. |

---

## API-003 Opportunities > POST create and GET return matching name and stage

**Priority:** High
**Type:** API / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | `POST /rest/opportunities` with an **Opportunity body**. | HTTP **201**. |
| 2 | Read `id` from the POST response. | An opportunity `id` is present. |
| 3 | `GET /rest/opportunities/{id}?fields=id,name,stage` | HTTP **200**. |
| 4 | Compare `id`, `name`, and `stage` with the request. | All match. |
