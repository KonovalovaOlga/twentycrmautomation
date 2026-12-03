const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { SettingsPage } = require('../../components/settingsPage');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-036';

describe('TC-036 Admin opens Settings Members', function () {
  let driver;

  before(async function () {
    driver = await getDriver();
  });

  it('Members page lists Admin role', async function () {
    const settings = new SettingsPage(driver);
    await runStep(TC, 1, 'open Settings Members', async () => {
      await settings.openMembers();
    });
    assert.equal(
      await settings.membersListShowsRole('Admin'),
      true,
      `${TC} step 3: Admin role label not visible on a Members row`,
    );
  });
});