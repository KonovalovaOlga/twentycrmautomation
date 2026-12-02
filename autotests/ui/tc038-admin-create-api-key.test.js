const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { SettingsPage } = require('../../components/settingsPage');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-038';

describe('TC-038 Admin sees Create API key', function () {
  let driver;

  before(async function () {
    driver = await getDriver();
  });

  it('Create API key control is visible', async function () {
    const settings = new SettingsPage(driver);
    await runStep(TC, 1, 'open Developers API', async () => {
      await settings.openDevelopersApi();
    });
    assert.equal(
      await settings.isCreateApiKeyVisible(),
      true,
      `${TC} step 2: Create API key control not visible`,
    );
  });
});