# Opportunities — Amount and currency

---

## Scope

Create opportunities with **Amount** and **Currency** in the UI, default currency from data model, and amount stability when closing the amount editor without edits (REST check).

---

### Out of Scope

Custom currencies beyond workspace settings; merge opportunities (see product merge cases).

---

## Table of Contents

- [TC-024 Opportunities > New opportunity saved with default currency](#tc-024-opportunities--new-opportunity-saved-with-default-currency)
- [TC-025 Opportunities > Amount > The saved amount stays unchanged after closing the editor without edits](#tc-025-opportunities--amount--the-saved-amount-stays-unchanged-after-closing-the-editor-without-edits)

---

## TC-024 Opportunities > New opportunity saved with default currency

**Priority:** High
**Type:** UI / API
**Preconditions:** Opportunity creation form is enabled. In **Settings → Data model → Opportunities → Amount**, **Default value** for currency is **United States Dollar (USD)**.
**Test data:** `qaOpportunity({ label: 'DefaultCurrency' })` → use `name` on the form.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Open **Opportunities** and click **Create Opportunity**. | The opportunity creation form opens. |
| 2 | Enter the generated opportunity name. | The name field shows the entered text. |
| 3 | Enter `1500` in **Amount**. Leave **Currency Code** at the default. | **Amount** shows `1500`; **Currency Code** shows **USD**. |
| 4 | Click **Create**. | The opportunity **record** opens; the title matches the entered name. |
| 5 | `GET /rest/opportunities/{id}?fields=id,name,amount` with a valid API key. | HTTP **200**. `amount.amountMicros` is **1500000000** (1500 × 10⁶). |
| 6 | Same response: check `amount.currencyCode`. | `amount.currencyCode` is **USD**. |

**Postconditions:** Opportunity exists with expected amount in Core REST.

---

## TC-025 Opportunities > Amount > The saved amount stays unchanged after closing the editor without edits

**Priority:** Medium
**Type:** UI / API
**Preconditions:** Through REST, a test opportunity exists at `458.64 USD` (`amount.amountMicros = 458640000`). The opportunity `id` is known.
**Test data:** `qaOpportunity({ label: 'Amount' })` → `name` and REST body `{ amountMicros: 458640000, currencyCode: "USD" }`.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Open **Settings → Experience → Number format** and select `1,234.56`. | **Number format** is `1,234.56`. |
| 2 | Open **Settings → Data model → Opportunities → Amount** and set **Number of decimals** to `0`. | **Number of decimals** is `0`. |
| 3 | Open **Opportunities** and open the test opportunity. | The test opportunity record opens. |
| 4 | Click the **Amount** field. | The amount editor opens. |
| 5 | Click the opportunity title. Do not type in the editor. | The amount editor closes. |
| 6 | `GET /rest/opportunities/{id}` and check `amount.amountMicros`. | `amount.amountMicros` is **458640000** (`458.64 USD`). |

**Postconditions:** Stored micros are unchanged after a no-op amount editor session.
