# Companies — Address

---

## Scope

Default country on the Companies **Address** field when creating a company with only a street.

---

### Out of Scope

Phone default country; changing the data-model default during the case steps.

---

## Table of Contents

- [TC-052 Companies > Create company > Default country is saved when only a street is entered](#tc-052-companies--create-company--default-country-is-saved-when-only-a-street-is-entered)

---

## TC-052 Companies > Create company > Default country is saved when only a street is entered

**Priority:** Medium
**Type:** UI / Functional
**Preconditions:** The default country for Companies > Address is Portugal.
**Test data:** A unique QA company name and `10 Test Street`.

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Open Companies and start creating a company. Check the Address field. | The country is prefilled with Portugal. |
| 2 | Enter the QA company name and street. Save without manually selecting a country. | The company is created. |
| 3 | Reopen the company and check its saved address. | The saved country is Portugal. |

**Postconditions:** The company address includes Portugal and `10 Test Street`.
