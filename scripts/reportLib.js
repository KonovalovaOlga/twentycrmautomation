// Shared helpers for reports/report.md and reports/report.log.
// Mocha calls recordMochaRun() after a suite. pruneReport() runs first.

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { isUiRunnable, screenshotForTest } = require('../lib/screenshots');

const MAX_AGE_DAYS = 10;
const ROOT = path.join(__dirname, '..');
const REPORTS_DIR = path.join(ROOT, 'reports');
const MD_PATH = path.join(REPORTS_DIR, 'report.md');
const LOG_PATH = path.join(REPORTS_DIR, 'report.log');
const STATE_PATH = path.join(REPORTS_DIR, '.report-state.json');

const TEST_AFFECTING_PREFIXES = [
  'tests/',
  'autotests/',
  'testcases/',
  'components/',
  'lib/',
  'config/',
];
const TEST_AFFECTING_FILES = new Set(['package.json', 'package-lock.json']);
const TRIAGE_PATH = path.join(ROOT, 'bug-reports', 'triage.json');

function ensureReportsDir() {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
}

function redact(text) {
  if (!text) {
    return '';
  }
  return String(text)
    .replace(/(authorization:\s*bearer\s+)\S+/gi, '$1[REDACTED]')
    .replace(/(\bBearer\s+)(?!tokens?\b)(\S+)/g, '$1[REDACTED]')
    .replace(/(TWENTY_API_KEY\s*[=:]\s*)\S+/gi, '$1[REDACTED]')
    .replace(/(TWENTY_PASSWORD\s*[=:]\s*)\S+/gi, '$1[REDACTED]')
    .replace(/(password\s*[=:]\s*)\S+/gi, '$1[REDACTED]');
}

function stripAnsi(text) {
  return String(text).replace(/\u001b\[[0-9;]*m/g, '');
}

function nowStamp(date = new Date()) {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'short',
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value || '';
  const day = `${get('year')}-${get('month')}-${get('day')}`;
  const time = `${get('hour')}:${get('minute')}:${get('second')}`;
  const shortTz = get('timeZoneName') || 'Unknown';
  return {
    date: day,
    display: `${day} ${time} ${shortTz} (${tz})`,
    tz,
  };
}

function cmd(bin, args) {
  const result = spawnSync(bin, args, {
    encoding: 'utf8',
    cwd: ROOT,
    timeout: 8000,
  });
  if (result.status !== 0) {
    return '';
  }
  return (result.stdout || '').trim();
}

function gitCommit() {
  return cmd('git', ['rev-parse', 'HEAD']) || 'Unknown';
}

function affectsTests(relPath) {
  const normalized = relPath.replaceAll('\\', '/').replace(/^\.\//, '');
  if (TEST_AFFECTING_FILES.has(normalized)) {
    return true;
  }
  return TEST_AFFECTING_PREFIXES.some((prefix) => normalized.startsWith(prefix));
}

function uncommittedTestFiles() {
  const porcelain = cmd('git', ['status', '--porcelain']);
  if (!porcelain) {
    return [];
  }
  const files = [];
  for (const line of porcelain.split('\n')) {
    if (!line.trim()) {
      continue;
    }
    const rel = line.slice(3).split(' -> ').pop().trim();
    if (affectsTests(rel)) {
      files.push(rel);
    }
  }
  return files.sort();
}

function gitSnapshot() {
  return {
    commit: gitCommit(),
    uncommittedTestFiles: uncommittedTestFiles(),
  };
}

function nodeVersion() {
  return process.version || 'Unknown';
}

function chromeVersion() {
  const macChrome =
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  if (fs.existsSync(macChrome)) {
    return cmd(macChrome, ['--version']) || 'Unknown';
  }
  return cmd('google-chrome', ['--version']) || 'Unknown';
}

function twentyVersion() {
  const images = cmd('docker', ['ps', '--format', '{{.Image}}']);
  if (!images) {
    return 'Unknown';
  }
  const match = images
    .split('\n')
    .map((line) => line.trim())
    .find((line) => /twenty/i.test(line));
  return match || 'Unknown';
}

function formatDuration(ms) {
  if (ms == null || Number.isNaN(ms)) {
    return 'Unknown';
  }
  if (ms < 1000) {
    return `${Math.round(ms)}ms`;
  }
  if (ms < 60_000) {
    const seconds = ms / 1000;
    const rounded = seconds >= 10 ? Math.round(seconds) : Number(seconds.toFixed(1));
    return `${rounded}s`;
  }
  const minutes = Math.floor(ms / 60_000);
  const seconds = Math.round((ms % 60_000) / 1000);
  return seconds ? `${minutes}m ${seconds}s` : `${minutes}m`;
}

function parseReportDate(text) {
  const match = String(text).match(/\bDate:\s*(\d{4}-\d{2}-\d{2})/);
  if (!match) {
    return null;
  }
  const parsed = new Date(`${match[1]}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed;
}

function deleteReportFiles() {
  for (const filePath of [MD_PATH, LOG_PATH, STATE_PATH]) {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
}

function pruneReport() {
  if (!fs.existsSync(MD_PATH)) {
    return { action: 'missing' };
  }

  const text = fs.readFileSync(MD_PATH, 'utf8');
  const runDate = parseReportDate(text);
  if (!runDate) {
    console.warn(
      'Kept reports/report.md and reports/report.log: no valid Date line was found, so they were not deleted.',
    );
    return { action: 'kept' };
  }

  const ageDays = (Date.now() - runDate.getTime()) / (24 * 60 * 60 * 1000);
  if (ageDays > MAX_AGE_DAYS) {
    const day = runDate.toISOString().slice(0, 10);
    deleteReportFiles();
    console.log(
      `Removed report files older than ${MAX_AGE_DAYS} days (run date ${day}).`,
    );
    return { action: 'pruned' };
  }

  return { action: 'current' };
}

function emptyState() {
  const stamp = nowStamp();
  const git = gitSnapshot();
  return {
    startedAt: stamp.display,
    startedDate: stamp.date,
    env: {
      twenty: twentyVersion(),
      node: nodeVersion(),
      chrome: chromeVersion(),
      commit: git.commit,
      uncommittedTestFiles: git.uncommittedTestFiles,
    },
    gitAtStart: git,
    suites: {},
    cleanupIssues: [],
  };
}

function loadState() {
  if (!fs.existsSync(STATE_PATH)) {
    return emptyState();
  }
  try {
    return JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
  } catch {
    return emptyState();
  }
}

function saveState(state) {
  ensureReportsDir();
  fs.writeFileSync(STATE_PATH, `${JSON.stringify(state, null, 2)}\n`);
}

function fillUnknownEnv(state) {
  if (!state.env.twenty || state.env.twenty === 'Unknown') {
    const twenty = twentyVersion();
    if (twenty !== 'Unknown') {
      state.env.twenty = twenty;
    }
  }
  if (!state.env.chrome || state.env.chrome === 'Unknown') {
    const chrome = chromeVersion();
    if (chrome !== 'Unknown') {
      state.env.chrome = chrome;
    }
  }
}

function suiteFromTests(tests) {
  let ui = 0;
  let api = 0;
  for (const item of tests) {
    const file = item.test?.file || '';
    if (
      file.includes(`${path.sep}tests${path.sep}ui${path.sep}`) ||
      file.includes(`${path.sep}autotests${path.sep}ui${path.sep}`)
    ) {
      ui += 1;
    }
    if (
      file.includes(`${path.sep}tests${path.sep}api${path.sep}`) ||
      file.includes(`${path.sep}autotests${path.sep}api${path.sep}`)
    ) {
      api += 1;
    }
  }
  if (ui && !api) {
    return 'ui';
  }
  if (api && !ui) {
    return 'api';
  }
  const joined = process.argv.join(' ');
  if (
    joined.includes(`${path.sep}tests${path.sep}ui${path.sep}`) ||
    joined.includes('tests/ui') ||
    joined.includes(`${path.sep}autotests${path.sep}ui${path.sep}`) ||
    joined.includes('autotests/ui')
  ) {
    return 'ui';
  }
  if (
    joined.includes(`${path.sep}tests${path.sep}api${path.sep}`) ||
    joined.includes('tests/api') ||
    joined.includes(`${path.sep}autotests${path.sep}api${path.sep}`) ||
    joined.includes('autotests/api')
  ) {
    return 'api';
  }
  return 'unknown';
}

function commandForSuite(suite) {
  const args = process.argv.slice(2);
  const joined = args.join(' ');
  const isolated = args.find((arg) => /\.test\.js$/.test(arg) && !arg.includes('*'));
  if (isolated) {
    return `npx mocha ${joined}`;
  }
  if (suite === 'ui') {
    return 'npm run test:ui';
  }
  if (suite === 'api') {
    return 'npm run test:api';
  }
  return joined ? `npx mocha ${joined}` : 'Unknown';
}

function argvLooksFiltered() {
  const joined = process.argv.join(' ');
  return /\s(--grep|-g|--fgrep|--invert)\b/.test(joined);
}

function isTargetedRun(suite, command, summary = {}, existing = null) {
  if (command !== `npm run test:${suite}`) {
    return true;
  }
  if (argvLooksFiltered()) {
    return true;
  }
  const previous = existing?.original;
  if (!previous) {
    return false;
  }
  const previousCount =
    (previous.productPassed || 0) +
    (previous.productFailed || 0) +
    (previous.pending || 0);
  const currentCount =
    (summary.productPassed || 0) +
    (summary.productFailed || 0) +
    (summary.pending || 0);
  return previousCount >= 10 && currentCount < previousCount / 2;
}

function isCleanupTest(test) {
  const file = test?.file || '';
  const title = typeof test?.fullTitle === 'function' ? test.fullTitle() : '';
  return /tc999/i.test(file) || /cleanup qa test data/i.test(title);
}

function testId(test) {
  const title = typeof test?.fullTitle === 'function' ? test.fullTitle() : '';
  const fromTitle = title.match(/\b(TC-\d+|API-\d+)\b/);
  if (fromTitle) {
    return fromTitle[1];
  }
  const file = path.basename(test?.file || '');
  const fromFile = file.match(/^(tc|api)(\d+)/i);
  if (fromFile) {
    const prefix = fromFile[1].toLowerCase() === 'api' ? 'API' : 'TC';
    return `${prefix}-${fromFile[2].padStart(3, '0')}`;
  }
  if (isCleanupTest(test)) {
    return 'tc999';
  }
  return title || file || 'Unknown';
}

function errorText(err) {
  if (!err) {
    return 'Unknown';
  }
  const message = redact(err.message || String(err)).split('\n')[0].trim();
  return message || 'Unknown';
}

function loadTriageEntries() {
  if (!fs.existsSync(TRIAGE_PATH)) {
    return [];
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(TRIAGE_PATH, 'utf8'));
    return Array.isArray(parsed.failures) ? parsed.failures : [];
  } catch {
    return [];
  }
}

function reportHref(reportPath) {
  if (!reportPath) {
    return '';
  }
  const abs = path.resolve(ROOT, reportPath);
  const rel = path.relative(REPORTS_DIR, abs).replaceAll('\\', '/');
  return rel;
}

function triageStatus(testId, error) {
  const message = String(error || '');
  const entries = loadTriageEntries().filter((entry) => entry.testId === testId);
  const match = entries.find(
    (entry) =>
      entry.symptom && message.toLowerCase().includes(String(entry.symptom).toLowerCase()),
  );
  if (!match) {
    return 'Needs investigation';
  }
  if (match.status === 'pending') {
    return 'Confirmed product defect · Report pending';
  }
  if (match.status === 'not-product') {
    return 'Not a product defect';
  }
  if (match.status === 'confirmed' && match.bugId && match.report) {
    const href = reportHref(match.report);
    return `Confirmed product defect · [${match.bugId}](${href})`;
  }
  return 'Needs investigation';
}

function screenshotsFromOutput(output) {
  const found = new Map();
  const pattern = /UI screenshot:\s+(\S+)/g;
  let match = pattern.exec(output || '');
  while (match) {
    const rel = match[1];
    const idMatch = path.basename(rel).match(/^(TC-\d+|API-\d+)/i);
    if (idMatch) {
      found.set(idMatch[1], rel);
    }
    match = pattern.exec(output || '');
  }
  return found;
}

function screenshotForFailure(item, fromOutput) {
  if (!isUiRunnable(item.test)) {
    return '';
  }
  return screenshotForTest(item.test) || fromOutput.get(testId(item.test)) || '';
}

function screenshotCell(screenshot) {
  if (!screenshot) {
    return '—';
  }
  const rel = String(screenshot).replaceAll('\\', '/');
  const abs = path.resolve(ROOT, rel);
  if (rel.startsWith('bug-reports/') && fs.existsSync(abs)) {
    const href = path.relative(REPORTS_DIR, abs).replaceAll('\\', '/');
    return `[screenshot](${href})`;
  }
  return `\`${rel.replaceAll('|', '\\|')}\``;
}

function summarizeTests(tests, stats, output) {
  let productPassed = 0;
  let productFailed = 0;
  let cleanupPassed = 0;
  let cleanupFailed = 0;
  const failures = [];
  const fromOutput = screenshotsFromOutput(output);

  for (const item of tests) {
    const cleanup = isCleanupTest(item.test);
    if (item.state === 'passed') {
      if (cleanup) {
        cleanupPassed += 1;
      } else {
        productPassed += 1;
      }
    } else if (item.state === 'failed') {
      if (cleanup) {
        cleanupFailed += 1;
      } else {
        productFailed += 1;
        const id = testId(item.test);
        const error = errorText(item.err);
        const screenshot = screenshotForFailure(item, fromOutput);
        failures.push({
          id,
          error,
          triage: triageStatus(id, error),
          ...(screenshot ? { screenshot } : {}),
        });
      }
    }
  }

  return {
    passed: stats.passes ?? productPassed + cleanupPassed,
    failed: stats.failures ?? productFailed + cleanupFailed,
    pending: stats.pending ?? 0,
    durationMs: stats.duration,
    productPassed,
    productFailed,
    cleanupPassed,
    cleanupFailed,
    failures,
  };
}

function snapshotEqual(left, right) {
  return (
    left.commit === right.commit &&
    JSON.stringify(left.uncommittedTestFiles) ===
      JSON.stringify(right.uncommittedTestFiles)
  );
}

function recordCleanupIssues(issues) {
  if (!issues?.length) {
    return;
  }
  const state = loadState();
  const existing = Array.isArray(state.cleanupIssues) ? state.cleanupIssues : [];
  state.cleanupIssues = existing.concat(
    issues.map((item) => ({
      object: item.object || 'unknown',
      id: item.id || '',
      error: redact(item.error || 'Unknown'),
    })),
  );
  saveState(state);
  writeReportFiles(state);
}

function cleanupLines(state) {
  const issues = state.cleanupIssues || [];
  if (!issues.length) {
    return [];
  }
  const lines = [
    '## Cleanup',
    '',
    'Leftover record sweep is not a product check. Already-deleted records were ignored. These other requests failed:',
    '',
    '| Object | Id | Error |',
    '|--------|----|-------|',
  ];
  for (const item of issues) {
    const object = String(item.object || 'unknown').replaceAll('|', '\\|');
    const id = String(item.id || '—').replaceAll('|', '\\|');
    const error = String(item.error || 'Unknown').replaceAll('|', '\\|');
    lines.push(`| ${object} | ${id} | ${error} |`);
  }
  lines.push('');
  return lines;
}

function recordMochaRun({ stats, tests, output }) {
  ensureReportsDir();
  const suite = suiteFromTests(tests);
  const stamp = nowStamp();
  const summary = summarizeTests(tests, stats || {}, output);
  const run = {
    at: stamp.display,
    command: commandForSuite(suite),
    ...summary,
    output: redact(stripAnsi(output)),
  };

  const state = loadState();
  fillUnknownEnv(state);
  if (!state.suites) {
    state.suites = {};
  }

  const current = gitSnapshot();
  if (!state.suites[suite]) {
    state.suites[suite] = {
      original: null,
      reruns: [],
    };
  }
  const existing = state.suites[suite];
  const previousGit =
    existing.original?.git || state.gitAtStart || { commit: 'Unknown', uncommittedTestFiles: [] };
  const recorded = {
    ...run,
    git: current,
  };
  if (isTargetedRun(suite, run.command, summary, existing)) {
    existing.reruns = existing.reruns || [];
    existing.reruns.push({
      ...recorded,
      codeChanged: snapshotEqual(previousGit, current) ? 'no' : 'yes',
    });
  } else {
    existing.original = recorded;
  }

  saveState(state);
  writeReportFiles(state);
}

function suiteRow(label, command, record) {
  if (!record) {
    return `| ${label} (\`${command}\`) | Not run | Not run | Not run | Not run |`;
  }
  const passed =
    Number.isInteger(record.productPassed) ? record.productPassed : record.passed;
  const failed =
    Number.isInteger(record.productFailed) ? record.productFailed : record.failed;
  return `| ${label} (\`${record.command || command}\`) | ${passed} | ${failed} | ${record.pending} | ${formatDuration(record.durationMs)} |`;
}

function fullRunRecord(suiteState) {
  return suiteState?.original || null;
}

function uiNote(record) {
  if (!record) {
    return '';
  }
  const caseCount = record.productPassed + record.productFailed;
  const cleanupCount = record.cleanupPassed + record.cleanupFailed;
  if (!cleanupCount) {
    return '';
  }
  return `UI: ${caseCount} product case${caseCount === 1 ? '' : 's'}. Leftover cleanup is not a product check.`;
}

function failureLines(record, heading) {
  if (!record?.failures?.length) {
    return [];
  }
  const hasScreenshots = record.failures.some((failure) => failure.screenshot);
  const lines = [
    `### ${heading}`,
    '',
  ];
  if (hasScreenshots) {
    lines.push(
      '| ID | Error | Triage status | Screenshot |',
      '|----|-------|---------------|------------|',
    );
  } else {
    lines.push(
      '| ID | Error | Triage status |',
      '|----|-------|---------------|',
    );
  }
  for (const failure of record.failures) {
    const error = String(failure.error).replaceAll('|', '\\|');
    const triage = triageStatus(failure.id, failure.error).replaceAll('|', '\\|');
    if (hasScreenshots) {
      lines.push(
        `| ${failure.id} | ${error} | ${triage} | ${screenshotCell(failure.screenshot)} |`,
      );
    } else {
      lines.push(`| ${failure.id} | ${error} | ${triage} |`);
    }
  }
  lines.push('');
  return lines;
}

function renderReport(state) {
  const env = state.env || {};
  const ui = state.suites?.ui;
  const api = state.suites?.api;
  const uiFull = fullRunRecord(ui);
  const apiFull = fullRunRecord(api);
  const commands = [];
  if (uiFull) {
    commands.push(`\`${uiFull.command}\``);
  }
  if (apiFull) {
    commands.push(`\`${apiFull.command}\``);
  }

  const uncommitted = env.uncommittedTestFiles || [];
  const uncommittedBlock = uncommitted.length
    ? uncommitted.map((file) => `- \`${file}\``).join('\n')
    : 'none';

  const lines = [
    '# Report',
    '',
    `Date: ${state.startedAt || 'Unknown'}`,
    `Twenty: ${env.twenty ? `\`${env.twenty}\`` : 'Unknown'}`,
    `Node.js: ${env.node || 'Unknown'}`,
    `Chrome: ${env.chrome || 'Unknown'}`,
    `Commit: ${env.commit ? `\`${env.commit}\`` : 'Unknown'}`,
    '',
    'Uncommitted changes that can affect tests:',
    uncommittedBlock,
    '',
    `Commands: ${commands.length ? commands.join(', ') : 'Unknown'}.`,
    '',
    'Full Mocha output: [report.log](report.log). Secrets were stripped from the saved log.',
    '',
    '## Full run',
    '',
    'Counts come from the last complete `npm run test:ui` / `npm run test:api`. A one-file or `--grep` rerun does not replace these numbers.',
    '',
    '| Suite | Passed | Failed | Pending | Duration |',
    '|-------|--------|--------|---------|----------|',
    suiteRow('UI', 'npm run test:ui', uiFull),
    suiteRow('API', 'npm run test:api', apiFull),
    '',
  ];

  const note = uiNote(uiFull);
  if (note) {
    lines.push(note, '');
  }

  lines.push('## Failures', '');
  const failureBlocks = [
    ...failureLines(uiFull, 'UI full run'),
    ...failureLines(apiFull, 'API full run'),
  ];
  if (failureBlocks.length) {
    lines.push(...failureBlocks);
  } else {
    lines.push('None.', '');
  }

  lines.push(...cleanupLines(state));

  const reruns = [
    ...(ui?.reruns || []).map((run, index) => ({ suite: 'UI', run, index })),
    ...(api?.reruns || []).map((run, index) => ({ suite: 'API', run, index })),
  ];
  lines.push('## Targeted reruns', '');
  if (!reruns.length) {
    lines.push('None.', '');
  } else {
    lines.push(
      '| Suite | Command | Passed | Failed | Pending | Duration |',
      '|-------|---------|--------|--------|---------|----------|',
    );
    for (const item of reruns) {
      const passed =
        Number.isInteger(item.run.productPassed) ? item.run.productPassed : item.run.passed;
      const failed =
        Number.isInteger(item.run.productFailed) ? item.run.productFailed : item.run.failed;
      lines.push(
        `| ${item.suite} | \`${item.run.command}\` | ${passed} | ${failed} | ${item.run.pending} | ${formatDuration(item.run.durationMs)} |`,
      );
    }
    lines.push('');
    for (const item of reruns) {
      lines.push(
        `### ${item.suite} targeted rerun ${item.index + 1}`,
        '',
        `Date: ${item.run.at || 'Unknown'}`,
        `Command: \`${item.run.command}\``,
        `Code changed before this rerun: ${item.run.codeChanged || 'Unknown'}`,
        `Passed: ${item.run.passed}, Failed: ${item.run.failed}, Pending: ${item.run.pending}, Duration: ${formatDuration(item.run.durationMs)}`,
        '',
      );
      if (item.run.failures?.length) {
        lines.push(...failureLines(item.run, 'Targeted rerun failures'));
      }
    }
  }

  return `${lines.join('\n').trim()}\n`;
}

function renderLog(state) {
  const header = [
    '# Test run log',
    `# Date: ${state.startedAt || 'Unknown'}`,
    '# Secrets stripped: Authorization headers, Bearer tokens, API keys, passwords',
    '',
  ];
  const chunks = [];
  for (const name of ['ui', 'api']) {
    const suite = state.suites?.[name];
    if (!suite?.original) {
      continue;
    }
    chunks.push(
      `## Command: ${suite.original.command}`,
      '',
      suite.original.output.replace(/^\n+/, '').replace(/\n+$/, ''),
      '',
    );
    (suite.reruns || []).forEach((run, index) => {
      chunks.push(
        `## Rerun ${index + 1}: ${run.command}`,
        '',
        run.output.replace(/^\n+/, '').replace(/\n+$/, ''),
        '',
      );
    });
  }
  return redact(`${header.join('\n')}\n${chunks.join('\n')}`.trim()) + '\n';
}

function writeReportFiles(state) {
  ensureReportsDir();
  fs.writeFileSync(MD_PATH, renderReport(state));
  fs.writeFileSync(LOG_PATH, renderLog(state));
}

function refreshPublishedReport() {
  if (!fs.existsSync(STATE_PATH)) {
    return { action: 'missing-state' };
  }
  const state = loadState();
  writeReportFiles(state);
  return { action: 'refreshed' };
}

module.exports = {
  MAX_AGE_DAYS,
  MD_PATH,
  LOG_PATH,
  STATE_PATH,
  pruneReport,
  recordMochaRun,
  recordCleanupIssues,
  refreshPublishedReport,
  triageStatus,
  isTargetedRun,
  redact,
};
