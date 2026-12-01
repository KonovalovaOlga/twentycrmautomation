# Campaigns — Twenty CRM UI Test Cases

---

## Scope

Campaign title and list search; delete.

---

### Out of Scope

—

---

## Table of Contents

- [TC-021 Campaigns list > Titled campaign appears in list](#tc-021-campaigns-list--titled-campaign-appears-in-list)
- [TC-022 Campaigns list > Deleted campaign not found by search](#tc-022-campaigns-list--deleted-campaign-not-found-by-search)

---

## TC-021 Campaigns list > Titled campaign appears in list

**Priority:** Medium
**Type:** UI / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to **Campaigns**; **Create Campaign** (Shared UI). | Record opens as **Untitled**. |
| 2 | Set title to `QA Camp {suffix}`. | The title shows that name. |
| 3 | Navigate to **Campaigns**; search for that name. | The results include that campaign. |

---

## TC-022 Campaigns list > Deleted campaign not found by search

**Priority:** Medium
**Type:** UI / Functional

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create campaign titled `QA Camp Del {suffix}` (stay on the record). | The title is set. |
| 2 | **Delete Campaign** (Shared UI). | A deleted confirmation message appears. |
| 3 | Search for `QA Camp Del {suffix}`. | No table rows; the name does not appear. |

---
