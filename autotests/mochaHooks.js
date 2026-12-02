// Close the shared Chrome window when the UI suite finishes.
// Leftover records from this process are deleted by id, then by run label.
const { closeDriver } = require('../lib/browser');
const { deleteLeftoverQaRecords } = require('../lib/deleteQaRecords');

exports.mochaHooks = {
  async afterAll() {
    try {
      await deleteLeftoverQaRecords();
    } catch (error) {
      console.error(`Leftover QA cleanup failed: ${error.message}`);
    }
    await closeDriver();
  },
};
