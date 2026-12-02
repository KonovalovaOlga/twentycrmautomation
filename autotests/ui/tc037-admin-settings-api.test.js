const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { SettingsPage } = require('../../components/settingsPage');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-037';

describe('TC-037 Admin opens Developers API', function () {
  let driver;

  before(async function () {
    driver = await getDriver();
  });

  it('API settings section is visible', async function () {
    const settings = new SettingsPage(driver);
    await runStep(TC, 1, 'open Developers API', async () => {
      await settings.openDevelopersApi();
    });
    const body = await settings.bodyIncludes('API');
    const keys = await settings.bodyIncludes('key');
    assert.equal(body || keys, true, `${TC} step 2: API section heading not visible`);
  });
});