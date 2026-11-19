// Delete reports/report.md and reports/report.log when the recorded
// run date is more than 10 days ago. Tests do not call this file.

const fs = require('node:fs');
const path = require('node:path');

const MAX_AGE_DAYS = 10;
const reportsDir = path.join(__dirname, '..', 'reports');
const mdPath = path.join(reportsDir, 'report.md');
const logPath = path.join(reportsDir, 'report.log');

if (!fs.existsSync(mdPath)) {
  process.exit(0);
}

const text = fs.readFileSync(mdPath, 'utf8');
const match = text.match(/\bDate:\s*(\d{4}-\d{2}-\d{2})/);
if (!match) {
  console.error('No Date in reports/report.md');
  process.exit(1);
}

const runDate = new Date(`${match[1]}T00:00:00`);
const ageDays = (Date.now() - runDate.getTime()) / (24 * 60 * 60 * 1000);

if (ageDays > MAX_AGE_DAYS) {
  fs.unlinkSync(mdPath);
  if (fs.existsSync(logPath)) {
    fs.unlinkSync(logPath);
  }
  console.log(`Removed report files older than ${MAX_AGE_DAYS} days (run date ${match[1]}).`);
}
