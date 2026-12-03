# POST Batch and Uniqueness

---

## Scope

Batch people and duplicate email.

---

### Out of Scope

Metadata API; UI flows in `Web/`.

---

## Table of Contents

- [API-010 People > Batch POST creates two distinct people](#api-010-people--batch-post-creates-two-distinct-people)
- [API-011 People > Duplicate primaryEmail rejected](#api-011-people--duplicate-primaryemail-rejected)

---

## API-010 People > Batch POST creates two distinct people

**Priority:** Medium
**Type:** API / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | `POST /rest/batch/people` with two **Person bodies** (different `{label}` / `lastName` and different `primaryEmail`). | HTTP **201**. |
| 2 | Inspect the batch response. | Two person records with two ids. |
| 3 | `GET /rest/people/{id}?fields=id,name,emails` for each id. | HTTP **200** for each. |
| 4 | Compare both returned people to the batch request (`name.lastName` and `emails.primaryEmail`). | Both records are present; each matches its batch entry. |

---

## API-011 People > Duplicate primaryEmail rejected

**Priority:** Medium
**Type:** API / Functional
**Related:** UI **TC-011**.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | `POST /rest/people` with a **Person body**. | HTTP **201**; keep `id` and email. |
| 2 | `POST /rest/people` with another **Person body**, different `lastName`, **same** `emails.primaryEmail`. | HTTP **400**; no new person id. |
| 3 | `GET /rest/people?filter=emails.primaryEmail[eq]:"{email}"&fields=id,emails` | HTTP **200**. |
| 4 | Count matching people. | Exactly one; its `id` is from step 1. |
