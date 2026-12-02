# API Testing — Twenty CRM

Manual Core REST cases for the local workspace. Reference: [`Core_REST_Reference.md`](Core_REST_Reference.md). UI overlap: [`../Web/README.md`](../Web/README.md).

---

## Request files

| File | Cases | Focus |
|------|-------|--------|
| [POST_Create_and_Read.md](POST_Create_and_Read.md) | API-001 – API-003 | Create and GET by id |
| [GET_Auth_and_Errors.md](GET_Auth_and_Errors.md) | API-004 – API-007 | Auth and client errors |
| [GET_Fields_and_Relations.md](GET_Fields_and_Relations.md) | API-008 – API-009 | `fields`, `depth`, company |
| [POST_Batch_and_Uniqueness.md](POST_Batch_and_Uniqueness.md) | API-010 – API-011 | Batch and duplicate email |
| [DELETE_and_Company_Links.md](DELETE_and_Company_Links.md) | API-012 – API-015 | Delete and company links |

---

## Tools

- [Twenty API docs](https://docs.twenty.com/developers/extend/api)
- Workspace OpenAPI: `{BASE_URL}/rest/open-api/core`
- **Settings → Developers → API** playground
- cURL, Postman, or the repo’s `npm run test:api` for regression

---

## Status codes on this project

Checked on the local workspace: create **201**, GET **200**, DELETE **200**, no key **403**, bad key **401**, missing person **404**, bad `fields` **400**, duplicate email **400**.