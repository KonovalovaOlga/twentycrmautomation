# Automated tests

Mocha suites for UI (Selenium) and HTTP API checks against local Twenty.

## Layout (flat by design)

| Path | Pattern | Maps to |
|------|---------|---------|
| `ui/` | `tcNNN-short-name.test.js` | `testcases/Web/**` case **TC-NNN** |
| `api/` | `apiNNN-short-name.test.js` | `testcases/API_Testing/**` case **API-NNN** |

We **do not** mirror `testcases/Web/People/`, `Security/`, etc. in folders. Module lives in the **filename** and in manual docs; Mocha already runs `autotests/ui/**/*.test.js`.

**Exceptions**

- Leftover cleanup is not a product case. `mochaHooks.js` deletes remaining records by tracked id, then by this run's label. Already-deleted records are ignored; other cleanup failures are printed and listed in the report.
- Failed UI tests save a PNG under `test-results/screenshots/<run-id>/` before suite `after()` teardown. Passing UI tests and API runs do not. The path is printed with the failure.
- If a shared-session UI test fails, the next `getDriver()` opens a new signed-in Chrome. Isolated login/Member/guest sessions still use `createDriver()`.
- Login / guest cases that must not use the shared Admin session use `createDriver()` from `lib/browser.js` and `quitDriver()` in `after()` — they never call `getDriver()` for setup.

## Commands

```bash
npm run test:one -- autotests/ui/tc005-search-after-rename.test.js
npm run test:ui
npm run test:api
HEADLESS=0 npm run test:ui   # show Chrome
```

Chrome is **headless** unless `HEADLESS=0` (or `false` / `no`) is set in `.env` or the shell. UI harness: `mochaHooks.js` closes the **shared** Chrome session after the full UI run.