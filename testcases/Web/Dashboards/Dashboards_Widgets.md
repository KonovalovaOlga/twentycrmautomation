# Dashboards — Twenty CRM UI Test Cases

---

## Scope

Open **My First Dashboard** and check widgets after reload.

---

### Out of Scope

Creating or deleting dashboards.

---

## Table of Contents

- [TC-019 Dashboards > Open dashboard and see target widget](#tc-019-dashboards--open-dashboard-and-see-target-widget)
- [TC-020 Dashboards > Widget still visible after reload](#tc-020-dashboards--widget-still-visible-after-reload)

---

## TC-019 Dashboards > Open dashboard and see target widget

**Priority:** Low
**Type:** UI / Functional
**Preconditions:** Dashboard **My First Dashboard** exists and shows widgets **Deals by Company** and **Deals created this month**. Do not create or delete this dashboard.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to **Dashboards**. | The Dashboards section opens. |
| 2 | Open **My First Dashboard**. | That dashboard opens. |
| 3 | Wait until loading finishes. | At least one widget header is visible. |
| 4 | Find **Deals by Company**. | That widget is visible. |

---

## TC-020 Dashboards > Widget still visible after reload

**Priority:** Low
**Type:** UI / Functional
**Preconditions:** Dashboard **My First Dashboard** exists and shows widgets **Deals by Company** and **Deals created this month**. Do not create or delete this dashboard.

**Steps and Results:**

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Open **My First Dashboard**. | The dashboard opens. |
| 2 | Confirm **Deals created this month** is visible. | The widget is visible. |
| 3 | Reload the page while staying on this dashboard. | The same dashboard opens. |
| 4 | Check **Deals created this month** again. | The widget is still visible. |
