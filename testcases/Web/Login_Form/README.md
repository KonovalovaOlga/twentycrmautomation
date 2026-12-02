# Login Form — Twenty CRM

Welcome / sign-in flow (email and password on local Docker).

---

## Files

| File | Cases |
|------|-------|
| [Login_Sign_In.md](Login_Sign_In.md) | TC-030 – TC-032 |
| [Login_Failures.md](Login_Failures.md) | TC-033 – TC-035 |
| [Login_Edge_Cases.md](Login_Edge_Cases.md) | TC-042 – TC-045 |

---

## Conventions

- Preconditions use `TWENTY_EMAIL` / `TWENTY_PASSWORD` from `.env`.
- Steps match `components/loginForm.js` (**Continue** → email → password → **Sign in**).
- Out of scope: SSO, magic link, mobile, biometric (portfolio [Login_Positive](https://github.com/eGoOki/QA-Portfolio/blob/main/Test_Cases/Web/Login_Form/Login_Positive.md) cases not used on this stack).