# GET Auth and Errors

---

## Scope

Auth failures, missing id, invalid `fields`.

---

### Out of Scope

Metadata API; UI flows in `Web/`.

---

## Table of Contents

- [API-004 Core REST > GET people without Authorization is rejected](#api-004-core-rest--get-people-without-authorization-is-rejected)
- [API-005 Core REST > GET people with invalid Bearer token is rejected](#api-005-core-rest--get-people-with-invalid-bearer-token-is-rejected)
- [API-006 People > GET by id that does not exist](#api-006-people--get-by-id-that-does-not-exist)
- [API-007 People list > Unknown field name in `fields` is rejected](#api-007-people-list--unknown-field-name-in-fields-is-rejected)

---

## API-004 Core REST > GET people without Authorization is rejected

**Priority:** High
**Type:** API / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | `GET /rest/people` with **no** `Authorization` header. | HTTP **403**. |
| 2 | Inspect the body. | No successful list of person records (error response, not data). |

---

## API-005 Core REST > GET people with invalid Bearer token is rejected

**Priority:** High
**Type:** API / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | `GET /rest/people` with `Authorization: Bearer` plus a random non-key string. | HTTP **401**. |
| 2 | Inspect the body. | No successful list of person records. |

---

## API-006 People > GET by id that does not exist

**Priority:** High
**Type:** API / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | `GET /rest/people/{id}` with a valid UUID that no person uses. | HTTP **404**. |
| 2 | Inspect the body. | No person record in a success shape. |

---

## API-007 People list > Unknown field name in `fields` is rejected

**Priority:** High
**Type:** API / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | `GET /rest/people?fields=id,thisFieldDoesNotExist` with a valid API key. | HTTP **400**. |

