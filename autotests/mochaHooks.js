// Close the shared Chrome window when the UI suite finishes.
const { closeDriver } = require('../lib/browser');

exports.mochaHooks = {
  async afterAll() {
    await closeDriver();
  },
};
