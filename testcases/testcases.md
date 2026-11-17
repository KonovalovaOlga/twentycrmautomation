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
| TC-020 | Dashboards | Metric or chart after reload |
| TC-021 | Workflows | Active workflow status |
| TC-022 | Workflows | Save blocked when trigger missing |
| TC-023 | Campaigns | Create with unique name in list |
| TC-024 | Campaigns | Deleted campaign not in search |

API cases live in a separate file: [api-testcases.md](api-testcases.md).

## People

TC-001: Twenty CRM > People list > New person is shown in the list after save

**Steps to reproduce**

1. Navigate to **People**
2. Click **Create**
3. Enter a unique QA name (e.g. `QA Person 001`)
4. Click **Create** to save
5. Check the **People** list for that name

**Expected result**

The person with that name is in the **People** list.

TC-002: Twenty CRM > Person record > Updated field value is kept after save

**Steps to reproduce**

1. Navigate to **People**
2. Click an existing person
3. Change a field (e.g. last name) to a new value
4. Save the record
5. Open the same person again and check that field

**Expected result**

The field shows the new value, not the old one.

TC-003: Twenty CRM > People list > Search returns a person that exists

**Steps to reproduce**

1. Navigate to **People**
2. Click the search field
3. Enter a person name you know exists
4. Check the list

**Expected result**

The list includes that person.

TC-004: Twenty CRM > People list > Search returns no rows for a name that does not exist

**Steps to reproduce**

1. Navigate to **People**
2. Click the search field
3. Enter `QA-no-such-person-99999` (or any string no person uses)
4. Check the list

**Expected result**

The list has no matching person.

TC-005: Twenty CRM > People list > Search by new name finds a person after rename

**Steps to reproduce**

1. Navigate to **People**
2. Click the person to rename
3. Change the name to a new unique value and save
4. Navigate to **People**
5. Click the search field and enter the **new** name
6. Check the list

**Expected result**

The list includes that person.

TC-006: Twenty CRM > People list > Search by old name does not find a person after rename

**Steps to reproduce**

1. Navigate to **People**
2. Click the search field
3. Enter the **old** name (before rename in TC-005)
4. Check the list

**Expected result**

The list has no matching person.

TC-007: Twenty CRM > Person record > Saved name and email stay the same after page reload

**Steps to reproduce**

1. Navigate to **People**
2. Click **Create**
3. Enter a unique QA name and a valid email
4. Click **Create** to save
5. Reload the page
6. Navigate to **People**, click that person, and check name and email

**Expected result**

Name and email match what you entered in step 3.

TC-008: Twenty CRM > Person record > Company link is not shown after unlink and reload

**Steps to reproduce**

1. Navigate to **People**
2. Click a person linked to a company
3. Remove the company link and save
4. Reload the page
5. Navigate to **People**, click the same person, and check the company field

**Expected result**

No company is shown where the UI normally shows a link.

TC-009: Twenty CRM > People list > Name with quotes and angle brackets is shown as plain text

**Steps to reproduce**

1. Navigate to **People**
2. Click **Create**
3. Enter the name `QA "Nick" <test> 001`
4. Click **Create** to save
5. Check that person’s row in the **People** list

**Expected result**

The full name is visible as text and the list layout looks normal.

TC-010: Twenty CRM > People list > Deleted person is not found by search

**Steps to reproduce**

1. Navigate to **People**
2. Click the person to delete
3. Delete the person and confirm if asked
4. Navigate to **People**
5. Click the search field, enter that person’s name, and check the list

**Expected result**

The list has no matching person.

TC-011: Twenty CRM > People > Create person > Duplicate email shows error and does not create a second record

**Steps to reproduce**

1. Navigate to **People**
2. Click **Create**
3. Enter a unique QA name and email (e.g. `qa.person.001@example.com`)
4. Click **Create** to save
5. Click **Create** again for a second person
6. Enter another QA name and the **same** email as in step 3
7. Click **Create** to save
8. Check the **People** list

**Expected result**

The message is shown: `This record already exists. Please check your data and try again.` The second person is not in the list with that email.

## Companies

TC-012: Twenty CRM > Companies list > New company is shown in the list after save

**Steps to reproduce**

1. Navigate to **Companies**
2. Click **Create**
3. Enter a unique QA name (e.g. `QA Company 001`)
4. Click **Create** to save
5. Check the **Companies** list for that name

**Expected result**

The company with that name is in the **Companies** list.

TC-013: Twenty CRM > Company record > Updated field value is kept after save

**Steps to reproduce**

1. Navigate to **Companies**
2. Click an existing company
3. Change a field (e.g. name) to a new value
4. Save the record
5. Open the same company again and check that field

**Expected result**

The field shows the new value, not the old one.

TC-014: Twenty CRM > Companies list > Search returns a company that exists

**Steps to reproduce**

1. Navigate to **Companies**
2. Click the search field
3. Enter a company name you know exists
4. Check the list

**Expected result**

The list includes that company.

TC-015: Twenty CRM > Companies list > Search returns no rows for a name that does not exist

**Steps to reproduce**

1. Navigate to **Companies**
2. Click the search field
3. Enter `QA-no-such-company-99999` (or any string no company uses)
4. Check the list

**Expected result**

The list has no matching company.

TC-016: Twenty CRM > Companies list > Deleted company is not found by search

**Steps to reproduce**

1. Navigate to **Companies**
2. Click the company to delete
3. Delete the company and confirm if asked
4. Navigate to **Companies**
5. Click the search field, enter that company’s name, and check the list

**Expected result**

The list has no matching company.

## Opportunities

TC-017: Twenty CRM > Opportunities > Opportunity stage change is shown on the record

**Steps to reproduce**

1. Navigate to **Opportunities**
2. Click an existing opportunity (or create one with a unique QA name and save)
3. Change the stage to another stage in the pipeline
4. Save if required
5. Open the same opportunity and check the stage field

**Expected result**

The stage matches the value you selected in step 3.

TC-018: Twenty CRM > Opportunities list > Search by old name does not find an opportunity after rename

**Steps to reproduce**

1. Navigate to **Opportunities**
2. Click an opportunity and change its name to a new unique QA name, then save
3. Navigate to **Opportunities**
4. Click the search field and enter the **old** name
5. Check the list

**Expected result**

The list has no matching opportunity.

## Dashboards

TC-019: Twenty CRM > Dashboards > Selected dashboard opens and shows widgets

**Steps to reproduce**

1. Navigate to **Dashboards** (or **Analytics**, if that is where dashboards live in your workspace)
2. Click a dashboard from the list (or the default dashboard)
3. Wait for the page to finish loading
4. Check that at least one widget or chart is visible

**Expected result**

The dashboard opens without an error page and at least one widget or chart is shown.

TC-020: Twenty CRM > Dashboards > Dashboard content matches data after page reload

**Steps to reproduce**

1. Navigate to **Dashboards** and open a dashboard that shows a number or chart tied to your data (e.g. people or companies count)
2. Note one visible metric label and value (or that a chart is present)
3. Reload the page
4. Open the same dashboard and check that metric or chart again

**Expected result**

The same dashboard loads and the metric or chart is still shown (values may refresh but the widget is not empty or broken).

## Workflows

TC-021: Twenty CRM > Workflows > Active workflow shows as active after you turn it on

**Steps to reproduce**

1. Navigate to **Workflows**
2. Click **Create** (or open a draft workflow)
3. Set a name with QA prefix and configure a minimal valid workflow per UI (trigger + one step)
4. Save and set status to **Active** (or publish), if the UI asks
5. Return to the workflows list and find that workflow

**Expected result**

The workflow appears in the list with an **Active** (or equivalent) status.

TC-022: Twenty CRM > Workflows > Workflow cannot be saved without a trigger

**Steps to reproduce**

1. Navigate to **Workflows**
2. Click **Create**
3. Enter a unique QA workflow name
4. Do **not** add a trigger (leave trigger empty)
5. Try to save or activate the workflow

**Expected result**

Save or activate is blocked, or an error explains that a trigger is required.

## Campaigns

TC-023: Twenty CRM > Campaigns list > New campaign is shown in the list after save

**Steps to reproduce**

1. Navigate to **Campaigns**
2. Click **Create**
3. Enter a unique QA campaign name (e.g. `QA Campaign 001`)
4. Complete any required fields and save
5. Check the **Campaigns** list for that name

**Expected result**

The campaign with that name is in the **Campaigns** list.

TC-024: Twenty CRM > Campaigns list > Deleted campaign is not found by search

**Steps to reproduce**

1. Navigate to **Campaigns**
2. Click a campaign with a unique QA name
3. Delete the campaign and confirm if asked
4. Navigate to **Campaigns**
5. Click the search field, enter that campaign name, and check the list

**Expected result**

The list has no matching campaign.
