# User Roles — Twenty CRM

**Admin** vs **Member** on the local workspace (from portfolio [Admin_Access](https://github.com/eGoOki/QA-Portfolio/blob/main/Test_Cases/Web/User_Roles/Admin_Access.md) and [User_Access](https://github.com/eGoOki/QA-Portfolio/blob/main/Test_Cases/Web/User_Roles/User_Access.md), trimmed to Twenty Settings).

---

## Files

| File | Cases |
|------|-------|
| [Admin_Settings_Access.md](Admin_Settings_Access.md) | TC-036 – TC-038 |
| [Member_Access.md](Member_Access.md) | TC-039 – TC-041 |

---

## Preconditions

| Variable | Role |
|----------|------|
| `TWENTY_EMAIL` / `TWENTY_PASSWORD` | **Admin** (default automation user); workspace display name **Admin QA** (`firstName` Admin, `lastName` QA) |
| `TWENTY_MEMBER_EMAIL` / `TWENTY_MEMBER_PASSWORD` | **Member** (invite in **Settings → Members** or seed user); display name **Member QA** (`Member` / `QA`) |

Set these names on invite signup or in **Settings → Profile** so **Created by** in lists matches the role.

Keep at least one **Admin** in the workspace. Do not remove your only Admin while testing role changes.