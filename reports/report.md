# Report

Date: 2026-11-18 21:39:51 PST (America/Los_Angeles)
Twenty: `twentycrm/twenty:v2.58.0`
Node.js: v26.13.0
Chrome: Google Chrome 157.0.8103.79
Commit: `bec9fa0d2d44181621f349ca39ef26f8e12c7d7b`

Uncommitted changes that can affect tests:
- `package.json`

Commands: `npm run test:ui`, `npm run test:api`.

Full Mocha output: [report.log](report.log). Secrets were stripped from the saved log.

## Results

| Suite | Passed | Failed | Pending | Duration |
|-------|--------|--------|---------|----------|
| UI (`npm run test:ui`) | 23 | 0 | 0 | 6m |
| API (`npm run test:api`) | 15 | 0 | 0 | 517ms |

UI: 22 test cases + 1 cleanup check. Cleanup succeeded. Mocha printed 23 passing in this suite because cleanup is included.

## Failures

None.

## Reruns

None.
