# BUG-005 — Companies > Create company > Default country is missing after saving

**Environment** — Twenty `twentycrm/twenty:v2.58.0`, dedicated local Docker workspace, Chrome 158 (headless UI run). Mocha HEAD `008679b` with uncommitted test-affecting files listed in that report.

**Preconditions** — The default country for Companies > Address is Portugal.

## Steps to reproduce

1. Open Companies and start creating a company. Check the Address field.
2. Enter the QA company name and street. Save without manually selecting a country.
3. Reopen the company and check its saved address.

## Actual result

The create form showed **Country No country**. After save, Address was `10 Test Street` with no Portugal.

![Company record whose Address shows 10 Test Street and no country](assets/BUG-005/company-street-no-country.png)

[Mocha report — TC-052, step 1](https://github.com/KonovalovaOlga/twentycrmautomation/blob/008679b869e96a7ceda9075eebd1efa66ad2479e/reports/report.md)

## Expected result

The country is prefilled with Portugal.

## Automation

- [TC-052 — Written case](../testcases/Web/Companies/Companies_Address.md#tc-052-companies--create-company--default-country-is-saved-when-only-a-street-is-entered)
- [Automated test](../autotests/ui/tc052-company-default-country.test.js)
