const assert = require('node:assert/strict');
const { createDriver, quitDriver } = require('../../lib/browser');
const { LoginForm } = require('../../components/loginForm');
const { SettingsPage } = require('../../components/settingsPage');
const { BASE_URL } = require('../../config');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-041';

describe('TC-041 Member cannot open Members settings', function () {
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

  it('Member cannot manage workspace members', async function () {
    const settings = new SettingsPage(driver);
    await runStep(TC, 1, 'open Settings', async () => {
      await settings.open();
    });
    assert.equal(await settings.hasNavLink('Members'), false, `${TC} step 2: Members nav hidden`);

    await driver.get(`${BASE_URL}/settings/members`);
    assert.equal(
      await settings.inviteControlIsVisible(),
      false,
      `${TC} step 3: invite/manage controls must not show for Member`,
    );
  });
});