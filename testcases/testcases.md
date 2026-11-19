# Test cases Twenty CRM

## Coverage overview

| ID | Module | What we check |
|----|--------|----------------|
| TC-001 | People | Create |
| TC-002 | People | Update field |
| TC-003 | People | Search, found |
| TC-004 | People | Search, not found |
| TC-005 | People | Search after rename (new name) |
| TC-006 | People | Search after rename (old name) |
| TC-007 | People | Data after page reload |
| TC-008 | People | Unlink company |
| TC-009 | People | Special characters in name |
| TC-010 | People | Delete + search |
| TC-011 | People | Duplicate email error |
| TC-012 | Companies | Create |
| TC-013 | Companies | Update field |
| TC-014 | Companies | Search, found |
| TC-015 | Companies | Search, not found |
| TC-016 | Companies | Delete + search |
| TC-017 | Opportunities | Stage change on record |
| TC-018 | Opportunities | Search after rename (old name) |
| TC-019 | Dashboards | Dashboard opens |
| TC-020 | Dashboards | Widget still shown after reload |
| TC-021 | Campaigns | Create with unique name in list |
| TC-022 | Campaigns | Deleted campaign not in search |

API cases live in a separate file: [api-testcases.md](api-testcases.md).

## QA data

Use the prefixes from `lib/testData.js`. Cleanup (`lib/deleteQaRecords.js` and `tc999`) finds leftover records whose names start with these prefixes:

| Object | Prefix |
|--------|--------|
| Person | `QA Person` |
| Company | `QA Company` |
| Opportunity | `QA Opp` |
| Campaign | `QA Camp` |

Give every created name its own unique suffix for this run. Person email is `qa.person.{suffix}@example.com`. Two cases must not reuse the same name or email.

Names that must not exist use `QA-no-such-person-{suffix}` and `QA-no-such-company-{suffix}`. Those strings are not cleanup prefixes.

In the steps, `{suffix}` means that unique suffix. After a rename, delete the **new** name; if the rename never happened, delete the old name.

## Shared UI actions

- **Search:** On a list, click **Filter**, then **Search any field**, and type the exact QA name. For People, Companies, and Campaigns, a not-found search must show **no table rows** and must not show that name. For Opportunities, a not-found search must not show that name (the view may be a board, not a people-style table).
- **Create Person / Company / Opportunity:** Click the create button on that list, enter the unique QA name (and email when the case says so), then click **Create** on the form.
- **Create Campaign:** Click **Create Campaign**. The record opens as **Untitled**. Double-click **Untitled**, type the unique `QA Camp` name, press Enter. There is no Save button. You stay on the campaign record.
- **Rename a person:** Open the person. Double-click the displayed name. Set **First name** and **Last name** so the full name equals the new unique `QA Person` name. Press Enter.
- **Rename a company, opportunity, or campaign:** Double-click the title, type the new unique name, press Enter. There is no Save button.
- **Delete:** Open the record. Open **Command Menu**. Choose **Delete Person**, **Delete Company**, **Delete Opportunity**, or **Delete Campaign**. Wait until the deleted message is shown.
- **Unlink company:** On the person, open the company field (**Edit field**) and choose **No Company**.

## Cleanup

Cases that create QA records must delete them even if a later check fails. Names must keep the prefixes above so cleanup can find them. For TC-008, delete the person and the company. For TC-011, delete the first person and the second if it was created.

Do not delete **My First Dashboard**. UI automation also runs `tc999` to remove leftover QA records after the suite.

## People

TC-001: Twenty CRM > People list > New person is shown in the list after save

**Steps to reproduce**

1. Navigate to **People**.
2. Click **Create Person**.
3. Enter a unique name `QA Person {suffix}`.
4. Click **Create** on the form.
5. Search the **People** list for that name.

**Expected result**

The person with that name is in the list.

TC-002: Twenty CRM > Person record > Updated field value is kept after save

**Steps to reproduce**

1. Navigate to **People**.
2. Click **Create Person**, enter unique name `QA Person Old {suffix}`, and click **Create**.
3. Open that person.
4. Rename the person to unique name `QA Person New {suffix}` and press Enter.
5. Open `QA Person New {suffix}` and check the displayed name.

**Expected result**

The displayed name on the record is `QA Person New {suffix}`.

TC-003: Twenty CRM > People list > Search returns a person that exists

**Steps to reproduce**

1. Navigate to **People**.
2. Click **Create Person**, enter unique name `QA Person Search {suffix}`, and click **Create**.
3. Search the **People** list for `QA Person Search {suffix}`.

**Expected result**

The list includes `QA Person Search {suffix}`.

TC-004: Twenty CRM > People list > Search returns no rows for a name that does not exist

**Steps to reproduce**

1. Navigate to **People**.
2. Search for unique string `QA-no-such-person-{suffix}` (do not create this person).

**Expected result**

The list shows no rows. That string does not appear in any row.

TC-005: Twenty CRM > People list > Search by new name finds a person after rename

**Steps to reproduce**

1. Navigate to **People**.
2. Click **Create Person**, enter unique name `QA Person SearchOld {suffix}`, and click **Create**.
3. Open that person, rename it to unique name `QA Person SearchNew {suffix}`, and press Enter.
4. Navigate to **People**.
5. Search for `QA Person SearchNew {suffix}`.

**Expected result**

The list includes `QA Person SearchNew {suffix}`.

TC-006: Twenty CRM > People list > Search by old name does not find a person after rename

**Steps to reproduce**

1. Navigate to **People**.
2. Click **Create Person**, enter unique name `QA Person From {suffix}`, and click **Create**.
3. Open that person, rename it to unique name `QA Person To {suffix}`, and press Enter.
4. Navigate to **People**.
5. Search for `QA Person From {suffix}`.

**Expected result**

The list shows no rows. `QA Person From {suffix}` does not appear.

TC-007: Twenty CRM > Person record > Saved name and email stay the same after page reload

**Steps to reproduce**

1. Navigate to **People**.
2. Click **Create Person**.
3. Enter unique name `QA Person Reload {suffix}` and unique email `qa.person.{suffix}@example.com`.
4. Click **Create**.
5. Open that person.
6. Reload the person page. Stay on that record.
7. Check name and email on that page.

**Expected result**

The displayed name is `QA Person Reload {suffix}`. The email is `qa.person.{suffix}@example.com`.

TC-008: Twenty CRM > Person record > Company link is not shown after unlink and reload

**Steps to reproduce**

1. Navigate to **Companies**.
2. Click **Create Company**, enter unique name `QA Company Link {suffix}`, and click **Create**.
3. Navigate to **People**.
4. Click **Create Person**, enter unique name `QA Person Link {suffix}`, set **Company** to `QA Company Link {suffix}`, and click **Create**.
5. Open `QA Person Link {suffix}` and confirm the company is shown.
6. Open the company field, choose **No Company**.
7. Reload the person page and check the company field.

**Expected result**

The company field does not show `QA Company Link {suffix}`.

TC-009: Twenty CRM > People list > Name with quotes and angle brackets is shown as plain text

**Steps to reproduce**

1. Navigate to **People**.
2. Click **Create Person**.
3. Enter unique name `QA Person {suffix} "test" <ok>`.
4. Click **Create**.
5. Search the **People** list for that name.

**Expected result**

That exact name is visible in the People row, including the quotes and `<ok>`. The angle brackets show as characters, not as an HTML tag.

TC-010: Twenty CRM > People list > Deleted person is not found by search

**Steps to reproduce**

1. Navigate to **People**.
2. Click **Create Person**, enter unique name `QA Person Del {suffix}`, and click **Create**.
3. Open that person. Open **Command Menu** and choose **Delete Person**.
4. Navigate to **People**.
5. Search for `QA Person Del {suffix}`.

**Expected result**

The list shows no rows. `QA Person Del {suffix}` does not appear.

TC-011: Twenty CRM > People > Create person > Duplicate email shows error and does not create a second record

**Steps to reproduce**

1. Navigate to **People**.
2. Click **Create Person**, enter unique name `QA Person Dup {suffix}` and unique email `qa.person.{suffix}@example.com`, and click **Create**.
3. Click **Create Person** again.
4. Enter unique name `QA Person Dup Other {suffix}` and the **same** email as step 2.
5. Click **Create**.
6. Check that the error is visible on the form.
7. Close the form. Search **People** for `QA Person Dup Other {suffix}`.

**Expected result**

The message `This record already exists. Please check your data and try again.` is shown. Search for `QA Person Dup Other {suffix}` returns no rows.

## Companies

TC-012: Twenty CRM > Companies list > New company is shown in the list after save

**Steps to reproduce**

1. Navigate to **Companies**.
2. Click **Create Company**.
3. Enter a unique name `QA Company {suffix}`.
4. Click **Create**.
5. Search the **Companies** list for that name.

**Expected result**

The company with that name is in the list.

TC-013: Twenty CRM > Company record > Updated field value is kept after save

**Steps to reproduce**

1. Navigate to **Companies**.
2. Click **Create Company**, enter unique name `QA Company Old {suffix}`, and click **Create**.
3. Open that company.
4. Double-click the title, type unique name `QA Company New {suffix}`, and press Enter.
5. Open `QA Company New {suffix}` and check the title.

**Expected result**

The record title is `QA Company New {suffix}`.

TC-014: Twenty CRM > Companies list > Search returns a company that exists

**Steps to reproduce**

1. Navigate to **Companies**.
2. Click **Create Company**, enter unique name `QA Company Search {suffix}`, and click **Create**.
3. Search the **Companies** list for `QA Company Search {suffix}`.

**Expected result**

The list includes `QA Company Search {suffix}`.

TC-015: Twenty CRM > Companies list > Search returns no rows for a name that does not exist

**Steps to reproduce**

1. Navigate to **Companies**.
2. Search for unique string `QA-no-such-company-{suffix}` (do not create this company).

**Expected result**

The list shows no rows. That string does not appear in any row.

TC-016: Twenty CRM > Companies list > Deleted company is not found by search

**Steps to reproduce**

1. Navigate to **Companies**.
2. Click **Create Company**, enter unique name `QA Company Del {suffix}`, and click **Create**.
3. Open that company. Open **Command Menu** and choose **Delete Company**.
4. Navigate to **Companies**.
5. Search for `QA Company Del {suffix}`.

**Expected result**

The list shows no rows. `QA Company Del {suffix}` does not appear.

## Opportunities

TC-017: Twenty CRM > Opportunities > Opportunity stage change is shown on the record

**Steps to reproduce**

1. Navigate to **Opportunities**.
2. Click **Create Opportunity**, enter unique name `QA Opp Stage {suffix}`, and click **Create**.
3. Open `QA Opp Stage {suffix}` and confirm **Stage** is **New**.
4. Double-click **New**, choose **Screening**.
5. Open the same opportunity again and check **Stage**.

**Expected result**

**Stage** is **Screening**.

TC-018: Twenty CRM > Opportunities list > Search by old name does not find an opportunity after rename

**Steps to reproduce**

1. Navigate to **Opportunities**.
2. Click **Create Opportunity**, enter unique name `QA Opp Old {suffix}`, and click **Create**.
3. Open that opportunity, double-click the title, type unique name `QA Opp New {suffix}`, and press Enter.
4. Navigate to **Opportunities**.
5. Search for `QA Opp Old {suffix}`.

**Expected result**

No opportunity named `QA Opp Old {suffix}` is shown.

## Dashboards

**Preconditions (TC-019 and TC-020):** Dashboard **My First Dashboard** already exists. It already shows the widgets **Deals by Company** and **Deals created this month**. Do not create or delete this dashboard.

TC-019: Twenty CRM > Dashboards > Selected dashboard opens and shows widgets

**Steps to reproduce**

1. Navigate to **Dashboards**.
2. Open **My First Dashboard**.
3. Wait until the dashboard finishes loading.
4. Check that **Deals by Company** is visible.

**Expected result**

The dashboard opens with no error page. **Deals by Company** is shown.

TC-020: Twenty CRM > Dashboards > Named widget is still shown after page reload

**Steps to reproduce**

1. Navigate to **Dashboards** and open **My First Dashboard**.
2. Confirm the widget **Deals created this month** is visible.
3. Reload the dashboard page. Stay on that page.
4. Check **Deals created this month**.

**Expected result**

After reload, **Deals created this month** is still visible.

## Campaigns

TC-021: Twenty CRM > Campaigns list > New campaign is shown in the list after the title is entered

**Steps to reproduce**

1. Navigate to **Campaigns**.
2. Click **Create Campaign**.
3. Double-click **Untitled**, type unique name `QA Camp {suffix}`, press Enter.
4. Navigate to **Campaigns**.
5. Search for that name.

**Expected result**

The campaign with that name is in the **Campaigns** list.

TC-022: Twenty CRM > Campaigns list > Deleted campaign is not found by search

**Steps to reproduce**

1. Navigate to **Campaigns**.
2. Click **Create Campaign**. Double-click **Untitled**, type unique name `QA Camp Del {suffix}`, press Enter (you are on the campaign).
3. Open **Command Menu** and choose **Delete Campaign**. Wait for the deleted message.
4. Navigate to **Campaigns**.
5. Search for `QA Camp Del {suffix}`.

**Expected result**

The list shows no rows. `QA Camp Del {suffix}` does not appear.

## Notes

- **Verify locally:** People create form may be one name field, while rename uses **First name** and **Last name**.
- **Verify locally:** Default opportunity **Stage** is **New** only if the workspace pipeline was not changed.
- **Verify locally:** Opportunities after search may be a board of links, not a People-style table. TC-018 checks that the old name is absent, not a row count.
- **Verify locally:** Exact deleted-message text. Automation waits for `/has been deleted/i`.
