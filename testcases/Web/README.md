# Web Test Suite — Twenty CRM

UI manual test cases for a local Twenty workspace. Shared QA rules: [`../00-docs/QA_Data_and_UI_Conventions.md`](../00-docs/QA_Data_and_UI_Conventions.md).

---

## Modules

| Module | File | Cases |
|--------|------|-------|
| People | [People/People_Records_and_Search.md](People/People_Records_and_Search.md) | TC-001 – TC-011 |
| People | [People/People_Merge_and_Tasks.md](People/People_Merge_and_Tasks.md) | TC-023 |
| Companies | [Companies/Companies_Records_and_Search.md](Companies/Companies_Records_and_Search.md) | TC-012 – TC-016 |
| Companies | [Companies/Companies_People_Links.md](Companies/Companies_People_Links.md) | TC-026 |
| Companies | [Companies/Companies_Address.md](Companies/Companies_Address.md) | TC-052 |
| Opportunities | [Opportunities/Opportunities_Pipeline.md](Opportunities/Opportunities_Pipeline.md) | TC-017 – TC-018 |
| Opportunities | [Opportunities/Opportunities_Amount_and_Currency.md](Opportunities/Opportunities_Amount_and_Currency.md) | TC-024 – TC-025 |
| Dashboards | [Dashboards/Dashboards_Widgets.md](Dashboards/Dashboards_Widgets.md) | TC-019 – TC-020 |
| Dashboards | [Dashboards/Dashboards_Custom_Component.md](Dashboards/Dashboards_Custom_Component.md) | TC-029 |
| Campaigns | [Campaigns/Campaigns_Titles.md](Campaigns/Campaigns_Titles.md) | TC-021 – TC-022 |
| Tasks | [Tasks/Tasks_Relations.md](Tasks/Tasks_Relations.md) | TC-027 |
| Tasks | [Tasks/Tasks_Date_Picker.md](Tasks/Tasks_Date_Picker.md) | TC-051 |
| Settings | [Settings/Settings_Data_Model_Metadata.md](Settings/Settings_Data_Model_Metadata.md) | TC-028 |
| Login Form | [Login_Form/Login_Sign_In.md](Login_Form/Login_Sign_In.md), [Login_Failures.md](Login_Failures.md), [Login_Edge_Cases.md](Login_Form/Login_Edge_Cases.md) | TC-030 – TC-035, TC-042 – TC-045 |
| User Roles | [User_Roles/Admin_Settings_Access.md](User_Roles/Admin_Settings_Access.md), [Member_Access.md](User_Roles/Member_Access.md) | TC-036 – TC-041 |
| Security | [Security/Security_Inputs_and_Access.md](Security/Security_Inputs_and_Access.md) | TC-046 – TC-048 |
| Navigation | [Navigation/Navigation_App_Chrome.md](Navigation/Navigation_App_Chrome.md) | TC-049 – TC-050 |
| Custom objects | [Custom_Objects/Custom_Object_Task_Relation.md](Custom_Objects/Custom_Object_Task_Relation.md) | TC-053 |

---

## Browser target

Manual runs use **Google Chrome** against `BASE_URL` (default `http://localhost:3000`), matching the automated UI suite.

---

## Automation mapping

Each `TC-XXX` maps to `autotests/ui/tcXXX-*.test.js` when automated.