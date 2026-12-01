# Settings — Data model (Metadata API)

---

## Scope

Update a required relation field’s **description** via Metadata GraphQL without changing **isNullable**.

---

### Out of Scope

Creating new objects or fields; Core REST record CRUD.

---

## Table of Contents

- [TC-028 Settings > Data model > Description of a required relation field can be changed](#tc-028-settings--data-model--description-of-a-required-relation-field-can-be-changed)

---

## TC-028 Settings > Data model > Description of a required relation field can be changed

**Priority:** Low
**Type:** API / Metadata
**Preconditions:** A custom or standard **relation** field exists with `isNullable: false`. You know its field `id`. Current `description` is not already `QA updated description {suffix}`.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Open **Settings → Developers → API**. Launch the playground and select the **Metadata** GraphQL schema. | The Metadata query editor opens. |
| 2 | Run `updateOneField` with the field `id` and `update: { description: "QA updated description {suffix}" }` only (do not send `isNullable` or relation flags). | Mutation succeeds; no GraphQL errors; response does not report validation failure. |
| 3 | Run `findOneField` with the same field `id`. | Successful GraphQL response with the field payload. |
| 4 | Check `description` in the response. | `description` equals **`QA updated description {suffix}`** (persisted, not the previous text). |
| 5 | Check `isNullable` in the same response. | `isNullable` is still **`false`** (required relation unchanged). |

**Postconditions:** Field description updated; required relation unchanged.
