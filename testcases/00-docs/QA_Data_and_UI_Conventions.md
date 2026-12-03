# QA Data and UI Conventions (Twenty CRM)

Conventions for all UI manual cases. Automated tests use `lib/testData.js`. API bodies: [`../API_Testing/Core_REST_Reference.md`](../API_Testing/Core_REST_Reference.md).

---

## QA data

Use the prefixes from `lib/testData.js`. The same rules apply in API cases.

| Object | Prefix | Example display name |
|--------|--------|----------------------|
| Person | `QA Person` | `QA Person Search 1730000000-1` |
| Company | `QA Company` | `QA Company Link 1730000000-1` |
| Opportunity | `QA Opp` | `QA Opp Stage 1730000000-1` |
| Campaign | `QA Camp` | `QA Camp Del 1730000000-1` |
| Task | `QA Task` | `QA Task DatePicker 1730000000-1` |

Give every created name and person email a **unique `{suffix}`** for this run (`{runId}-{n}` from `getQaRunId()`). Person email: `qa.person.{suffix}@example.com`. Do not reuse the same name or email across cases.

**Not-found strings** (never create these records): `QA-no-such-person-{suffix}`, `QA-no-such-company-{suffix}`. They are not cleanup prefixes.

In steps, `{suffix}` is your unique suffix. After a rename, delete the record under the **new** name; if rename failed, delete the old name.

---

## UI names and API names

Twenty stores a person as **first name** + **last name** in the API, while the create-person form often accepts one **display name** string. This project uses one convention everywhere (`lib/testData.js`):

| UI name you type | API `name.firstName` | API `name.lastName` |
|------------------|------------------------|---------------------|
| `QA Person {suffix}` | `QA Person` | `{suffix}` |
| `QA Person Old {suffix}` | `QA Person` | `Old {suffix}` |
| `QA Company Link {suffix}` | (company) `name` = same string | — |
| `QA Opp Stage {suffix}` | (opportunity) `name` = same string | — |

The **word after the prefix** (`Old`, `Link`, `Search`, …) is the **`{label}`** in API request bodies. Company and opportunity names are a single string in UI and API. Opportunity **stage** in the UI shows labels such as **New** and **Screening**; Core REST uses values such as `NEW` (see API reference). Campaigns are UI-only in this suite; Core REST cases do not cover campaigns.

---

## Shared UI actions

- **Search:** On a list, click **Filter**, then **Search any field**, type the exact QA string. If a previous step left a filter active, clear it or start from the list again before the next search.
- **Not found (People, Companies, Campaigns):** No table rows **and** the searched name does not appear on the list.
- **Not found (Opportunities):** On the **Opportunities** view, no card or link shows the searched name.
- **Create Person / Company / Opportunity:** Click the list **Create** button, enter the unique QA name (and email when the case says so), click **Create** on the form.
- **Link company on create (person):** In the create form, open **Company** → **Select**, search for the company name, pick it, then click **Create**.
- **Create Campaign:** Click **Create Campaign**. The record opens as **Untitled**. Double-click **Untitled**, type the unique `QA Camp` name, press Enter. There is no Save button.
- **Rename a person:** Open the person. Double-click the displayed name. Set **First name** to `QA Person` and **Last name** to `{label} {suffix}` so the full display name matches the case (for example `QA Person New {suffix}` → last name `New {suffix}`). Press Enter.
- **Rename a company, opportunity, or campaign:** Double-click the title, type the new unique name, press Enter.
- **Delete:** Open the record. Open **Command Menu**. Choose **Delete Person**, **Delete Company**, **Delete Opportunity**, or **Delete Campaign**. Wait until a deleted confirmation message is shown.
- **Unlink company:** On the person record, on **Company**, click **Edit field**, choose **No Company**.
- **Dismiss create form:** Press **Esc** or use the form close control so the list is visible again.

---

## Cleanup

Cases that create QA records must delete them even if a check fails. Automated tests delete by record id. Leftover records from the same Mocha process are removed by those ids, then by the run label in the name — not by sweeping every `QA Person` / `QA Company` prefix. **TC-008:** delete the person and the company. **TC-011:** delete the first person; delete the second only if it was created.

Do not delete **My First Dashboard** (TC-019, TC-020).

## Prepared fixtures

- **TC-051:** Create a task whose **Due Date** is January 15, 2026 (automation uses `POST /rest/tasks` with `dueAt`). The signed-in user's interface language is English.
- **TC-052:** In **Settings → Data model → Companies → Address**, set the default country to **Portugal**. Automation sets that default for the run and restores the previous value afterwards.
- **TC-053:** Create object **QA Projects** (singular **QA Project**) with a **Next Steps** relation to **Tasks**, show that column, and add row **QA Project A**. Numbered **Setup** steps are in the case file. Set `TWENTY_CUSTOM_OBJECT_PATH=/objects/qaProjects`, `TWENTY_CUSTOM_OBJECT_RECORD_NAME=QA Project A`, `TWENTY_CUSTOM_OBJECT_TASK_FIELD=Next Steps`.