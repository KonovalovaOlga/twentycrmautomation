# GET Fields and Relations

---

## Scope

`fields` projection and `depth` for company.

---

### Out of Scope

Metadata API; UI flows in `Web/`.

---

## Table of Contents

- [API-008 People list > `fields` returns only requested properties](#api-008-people-list--fields-returns-only-requested-properties)
- [API-009 Person > Company relation at depth 0 vs depth 1](#api-009-person--company-relation-at-depth-0-vs-depth-1)

---

## API-008 People list > `fields` returns only requested properties

**Priority:** Medium
**Type:** API / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | `POST /rest/people` with a **Person body**; keep `id`. | HTTP **201**. |
| 2 | `GET /rest/people?fields=id,name&filter=id[eq]:"{id}"` | HTTP **200**. |
| 3 | Find that person in the result. | The object has only `id` and `name` (no `emails` or other fields). |

---

## API-009 Person > Company relation at depth 0 vs depth 1

**Priority:** Medium
**Type:** API / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | `POST /rest/companies` with a **Company body**; keep `companyId`. | HTTP **201**. |
| 2 | `POST /rest/people` with a **Person body** plus that `companyId`. | HTTP **201**. |
| 3 | `GET /rest/people/{id}?depth=0&fields=id,name,company` | HTTP **200**. |
| 4 | `GET /rest/people/{id}?depth=1&fields=id,name,company` | HTTP **200**. |
| 5 | On the depth-0 body, check `companyId`. | It equals the created company id. |
| 6 | On the depth-0 body, check nested `company`. | No expanded company object (join id only). |
| 7 | On the depth-1 body, check `company.id` and `company.name`. | They match the created company. |
