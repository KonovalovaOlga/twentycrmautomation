# Security — Twenty CRM

Input handling, unauthenticated access, and safe injection-style strings on the **local QA** workspace only. Payloads create normal QA records where noted; delete them after the case (see [`../../00-docs/QA_Data_and_UI_Conventions.md`](../../00-docs/QA_Data_and_UI_Conventions.md)).

No brute force, load testing, direct database access, or scans against non-`BASE_URL` hosts.

---

## Files

| File | Cases |
|------|-------|
| [Security_Inputs_and_Access.md](Security_Inputs_and_Access.md) | TC-046 – TC-048 |

---

## Related coverage

| Case | Topic |
|------|--------|
| TC-009 | Quotes and angle brackets in person name (plain text) |
| API-004, API-005 | REST auth without or with invalid Bearer token |
| TC-033 – TC-035 | Failed sign-in (invalid credentials) |