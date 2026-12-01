# DELETE and Company Links

---

## Scope

DELETE person; company delete and filters.

---

### Out of Scope

Metadata API; UI flows in `Web/`.

---

## Table of Contents

- [API-012 People > DELETE then GET by id returns 404](#api-012-people--delete-then-get-by-id-returns-404)
- [API-013 Opportunities > Opportunity survives company DELETE](#api-013-opportunities--opportunity-survives-company-delete)
- [API-014 People > Person survives company DELETE with companyId cleared](#api-014-people--person-survives-company-delete-with-companyid-cleared)
- [API-015 People list > Filter by deleted companyId is empty; person still exists unlinked](#api-015-people-list--filter-by-deleted-companyid-is-empty-person-still-exists-unlinked)

---

## API-012 People > DELETE then GET by id returns 404

**Priority:** High
**Type:** API / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | `POST /rest/people` with a **Person body**; keep `id`. | HTTP **201**. |
| 2 | `DELETE /rest/people/{id}` | HTTP **200**. |
| 3 | `GET /rest/people/{id}` | HTTP **404**; no person record. |

---

## API-013 Opportunities > Opportunity survives company DELETE

**Priority:** High
**Type:** API / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | `POST /rest/companies` with a **Company body**; keep `companyId`. | HTTP **201**. |
| 2 | `POST /rest/opportunities` with an **Opportunity body** plus that `companyId`. | HTTP **201**. |
| 3 | `GET /rest/opportunities/{id}?depth=0&fields=id,name,company`; confirm `companyId`. | Matches the company id. |
| 4 | `DELETE /rest/companies/{companyId}` | HTTP **200**. |
| 5 | `GET /rest/opportunities/{id}?depth=0&fields=id,name,company` | HTTP **200**; same opportunity `id`; `companyId` is **null**. |

---

## API-014 People > Person survives company DELETE with companyId cleared

**Priority:** High
**Type:** API / Functional
**Related:** UI **TC-008** unlinks in UI; this case uses API delete on the company.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create company and person with that `companyId` (POST as in API-009). | Both **201**; keep person `id`. |
| 2 | `GET /rest/people/{id}?depth=0&fields=id,name,company`; confirm `companyId`. | Matches company id. |
| 3 | `DELETE /rest/companies/{companyId}` | HTTP **200**. |
| 4 | `GET /rest/people/{id}?depth=0&fields=id,name,company` | HTTP **200**; same person `id`; `companyId` is `null`. |

---

## API-015 People list > Filter by deleted companyId is empty; person still exists unlinked

**Priority:** High
**Type:** API / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create company and linked person; keep both ids. | Both **201**. |
| 2 | `GET /rest/people?filter=companyId[eq]:"{companyId}"&fields=id,name` | HTTP **200**; includes that person. |
| 3 | `DELETE /rest/companies/{companyId}` | HTTP **200**. |
| 4 | Repeat the same filter GET. | HTTP **200**; empty list. |
| 5 | `GET /rest/people/{id}?depth=0&fields=id,name,company` | HTTP **200**; same person `id`; `companyId` is `null`. |


