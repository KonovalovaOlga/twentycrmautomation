const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { DashboardsPage } = require('../../components/dashboardsPage');

describe('TC-020 Named widget after reload', function () {
  let driver;

  before(async function () {
    driver = await getDriver();
  });

  it('named widget is still shown after page reload', async function () {
    const dashboards = new DashboardsPage(driver);
    await dashboards.openDashboard('My First Dashboard');
    assert.equal(
      await dashboards.pageShows('Deals created this month'),
      true,
      'Expected Deals created this month before reload',
    );

    await driver.navigate().refresh();
    await dashboards.waitUntilLoaded();

    assert.equal(
      await dashboards.pageShows('Deals created this month'),
      true,
      'Expected Deals created this month after reload',
    );
  });
});
