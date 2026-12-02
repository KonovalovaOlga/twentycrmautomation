// Delete reports/report.md and reports/report.log when the recorded
// run date is more than 10 days ago. npm run test:ui and test:api call
// this first. A missing or invalid Date keeps the files and warns.

const { pruneReport } = require('./reportLib');

if (require.main === module) {
  pruneReport();
}

module.exports = { pruneReport };
