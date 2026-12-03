# Tasks — Twenty CRM

UI cases for **Tasks** and links to people, companies, and opportunities.

---

## Files

| File | Cases |
|------|-------|
| [Tasks_Relations.md](Tasks_Relations.md) | TC-027 |
| [Tasks_Date_Picker.md](Tasks_Date_Picker.md) | TC-051 |

---

## API helpers

Task links use Core REST **`POST /rest/taskTargets`** with `taskId` and one of `targetPersonId`, `targetCompanyId`, or `targetOpportunityId` per request (workspace OpenAPI: `TaskTarget` schema).

Shared QA naming: [`../../00-docs/QA_Data_and_UI_Conventions.md`](../../00-docs/QA_Data_and_UI_Conventions.md).