const { closeDriver } = require('../lib/session');

exports.mochaHooks = {
  async afterAll() {
    await closeDriver();
  },
};
