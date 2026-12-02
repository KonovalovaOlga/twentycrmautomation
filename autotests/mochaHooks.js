// Close the shared Chrome window when the UI suite finishes.
// Leftover records from this process are deleted by id, then by run label.
// Root afterEach runs after the test body and before the suite after() that
// deletes records or quits an isolated browser, so the screenshot is the
// failing page (current tab) while the session is still open.
const {
  closeDriver,
  getActiveDriver,
  getSharedDriver,
  markSharedSessionUnhealthy,
} = require('../lib/browser');
const { deleteLeftoverQaRecords } = require('../lib/deleteQaRecords');
const { recordCleanupIssues } = require('../scripts/reportLib');
const {
  captureFailureScreenshot,
  isUiRunnable,
  setCurrentRunnable,
} = require('../lib/screenshots');

function printCleanupErrors(errors) {
  console.error('Leftover QA cleanup failures (not a product check):');
  for (const item of errors) {
    const where = item.id ? `${item.object} ${item.id}` : item.object;
    console.error(`  ${where}: ${item.error}`);
  }
}

exports.mochaHooks = {
  async beforeEach() {
    setCurrentRunnable(this.currentTest);
  },
  async afterEach() {
    const test = this.currentTest;
    if (!test || test.state !== 'failed') {
      return;
    }
    await captureFailureScreenshot(getActiveDriver(), test);
    if (
      isUiRunnable(test) &&
      getSharedDriver() &&
      getActiveDriver() === getSharedDriver()
    ) {
      // Drop the broken window before the next test. after() of this file
      // still runs first and can delete QA records through the same Chrome.
      markSharedSessionUnhealthy();
    }
  },
  async afterAll() {
    let errors = [];
    try {
      const result = await deleteLeftoverQaRecords();
      errors = result.errors || [];
    } catch (error) {
      errors = [{ object: 'leftover', id: '', error: error.message || String(error) }];
    }
    if (errors.length) {
      printCleanupErrors(errors);
      try {
        recordCleanupIssues(errors);
      } catch (error) {
        console.error(`Could not record leftover cleanup in the report: ${error.message}`);
      }
    }
    await closeDriver();
  },
};
