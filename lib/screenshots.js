// Capture a PNG when a UI test fails. API tests and passing UI tests skip this.
// Paths: test-results/screenshots/<run-id>/<test-id>-attempt-<n>.png (gitignored).

const fs = require('node:fs');
const path = require('node:path');
const { getQaRunId } = require('./testData');

const ROOT = path.join(__dirname, '..');
const attempts = new Map();
const capturedByRunnable = new WeakMap();
const capturedByTestId = new Map();
let currentRunnable = null;

function setCurrentRunnable(runnable) {
  currentRunnable = runnable || null;
}

function getCurrentRunnable() {
  return currentRunnable;
}

function isUiRunnable(runnable) {
  if (!runnable) {
    return false;
  }
  let file = runnable.file || '';
  let node = runnable.parent;
  while (!file && node) {
    file = node.file || '';
    node = node.parent;
  }
  const normalized = file.replaceAll('\\', '/');
  return (
    normalized.includes('/autotests/ui/') || normalized.includes('/tests/ui/')
  );
}

function rememberScreenshot(runnable, relPath) {
  if (!relPath) {
    return;
  }
  if (runnable) {
    capturedByRunnable.set(runnable, relPath);
  }
  const testId = runnableTestId(runnable);
  capturedByTestId.set(`${getQaRunId()}:${testId}`, relPath);
}

function screenshotForTest(runnable) {
  if (runnable && capturedByRunnable.has(runnable)) {
    return capturedByRunnable.get(runnable);
  }
  if (!runnable) {
    return null;
  }
  return capturedByTestId.get(`${getQaRunId()}:${runnableTestId(runnable)}`) || null;
}

function runnableTestId(runnable) {
  if (!runnable) {
    return 'Unknown';
  }
  const title =
    typeof runnable.fullTitle === 'function' ? runnable.fullTitle() : '';
  const fromTitle = title.match(/\b(TC-\d+|API-\d+)\b/);
  if (fromTitle) {
    return fromTitle[1];
  }
  let file = runnable.file || '';
  let node = runnable.parent;
  while (!file && node) {
    file = node.file || '';
    node = node.parent;
  }
  const fromFile = path.basename(file).match(/^(tc|api)(\d+)/i);
  if (fromFile) {
    const prefix = fromFile[1].toLowerCase() === 'api' ? 'API' : 'TC';
    return `${prefix}-${fromFile[2].padStart(3, '0')}`;
  }
  return 'Unknown';
}

function safeFileId(testId) {
  return String(testId || 'Unknown').replace(/[^\w.-]+/g, '-');
}

function nextAttempt(runId, testId) {
  const key = `${runId}:${testId}`;
  const next = (attempts.get(key) || 0) + 1;
  attempts.set(key, next);
  return next;
}

async function captureFailureScreenshot(driver, runnable) {
  const testId = runnableTestId(runnable);
  if (!isUiRunnable(runnable)) {
    return null;
  }
  if (!driver) {
    console.error(`UI screenshot skipped for ${testId}: no browser session`);
    return null;
  }

  try {
    const runId = getQaRunId();
    const attempt = nextAttempt(runId, testId);
    const rel = path.join(
      'test-results',
      'screenshots',
      runId,
      `${safeFileId(testId)}-attempt-${attempt}.png`,
    );
    const abs = path.join(ROOT, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    const png = await driver.takeScreenshot();
    fs.writeFileSync(abs, png, 'base64');
    rememberScreenshot(runnable, rel);
    console.error(`UI screenshot: ${rel}`);
    return rel;
  } catch (error) {
    console.error(
      `UI screenshot failed for ${testId}: ${error.message || String(error)}`,
    );
    return null;
  }
}

module.exports = {
  setCurrentRunnable,
  getCurrentRunnable,
  isUiRunnable,
  runnableTestId,
  captureFailureScreenshot,
  screenshotForTest,
};
