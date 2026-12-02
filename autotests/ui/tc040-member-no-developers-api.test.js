const assert = require('node:assert/strict');
const { createDriver, quitDriver } = require('../../lib/browser');
const { LoginForm } = require('../../components/loginForm');
const { SettingsPage } = require('../../components/settingsPage');
const { BASE_URL } = require('../../config');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-040';

describe('TC-040 Member cannot open Developers API', function () {
  let driver;

  before(async function () {
    if (!process.env.TWENTY_MEMBER_EMAIL || !process.env.TWENTY_MEMBER_PASSWORD) {
      this.skip('TWENTY_MEMBER_EMAIL / TWENTY_MEMBER_PASSWORD required');
    }
    driver = await createDriver();
    await new LoginForm(driver).signInThroughWelcome(
      TC,
      process.env.TWENTY_MEMBER_EMAIL,
      process.env.TWENTY_MEMBER_PASSWORD,
    );
  });

  after(async function () {
    if (driver) {
      await quitDriver(driver);
    }
  });

  it('Member does not get Create API key', async function () {
    const settings = new SettingsPage(driver);
    await runStep(TC, 1, 'open Settings', async () => {
      await settings.open();
    });
    const navDev = await settings.hasNavLink('Developers');
    assert.equal(navDev, false, `${TC} step 2: Developers nav should be hidden for Member`);

    await driver.get(`${BASE_URL}/settings/developers`);
    assert.equal(
      await settings.isCreateApiKeyVisible(),
      false,
      `${TC} step 3: Create API key must not be available for Member`,
    );
  });
});