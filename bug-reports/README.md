# Defects found by automation

Product defects confirmed from the published Mocha run. Each completed report has one observable symptom. Test IDs stay linked here and in the bug files; Mocha regenerates `reports/report.md` and does not keep those links.

| ID | Location | Observed behavior | Related tests |
| --- | --- | --- | --- |
| [BUG-001](BUG-001-people-merge-panel-does-not-open.md) | People > Merge records | Merge panel does not open for two selected contacts | [TC-023](../testcases/Web/People/People_Merge_and_Tasks.md#tc-023-people--after-a-merge-the-task-from-the-removed-contact-is-linked-to-the-surviving-contact) |
| [BUG-002](BUG-002-task-linked-company-missing.md) | Tasks > Relations | Linked company does not appear on the task | [TC-027](../testcases/Web/Tasks/Tasks_Relations.md#tc-027-tasks--relations--task-shows-all-three-linked-records) |
| [BUG-003](BUG-003-dashboard-next-control-missing.md) | Dashboards > Company list widget | Next page control is missing | [TC-029](../testcases/Web/Dashboards/Dashboards_Custom_Component.md#tc-029-dashboards--custom-component--second-page-shows-the-remaining-company) |
| [BUG-004](BUG-004-admin-create-api-key-missing.md) | Settings > Developers API | Create API key is not shown for Admin | [TC-038](../testcases/Web/User_Roles/Admin_Settings_Access.md#tc-038-user-roles--admin-sees-create-api-key-on-developers-api) |
| [BUG-005](BUG-005-second-tab-create-person-missing.md) | People > Second tab | Create Person is missing while the URL is not Welcome | [TC-044](../testcases/Web/Login_Form/Login_Edge_Cases.md#tc-044-login-form--second-tab-reuses-active-session-on-people) |
