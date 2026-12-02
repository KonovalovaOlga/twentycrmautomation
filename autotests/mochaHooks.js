// Close the shared Chrome window when the UI suite finishes.
// Leftover records from this process are deleted by id, then by run label.
const { closeDriver } = require('../lib/browser');
const { deleteLeftoverQaRecords } = require('../lib/deleteQaRecords');
const { recordCleanupIssues } = require('../scripts/reportLib');

function printCleanupErrors(errors) {
  console.error('Leftover QA cleanup failures (not a product check):');
  for (const item of errors) {
    const where = item.id ? `${item.object} ${item.id}` : item.object;
    console.error(`  ${where}: ${item.error}`);
  }
}

exports.mochaHooks = {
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
