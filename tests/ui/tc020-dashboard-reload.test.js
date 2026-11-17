const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/session');
const { DashboardsPage } = require('../../components/dashboardsPage');

describe('TC-020 Dashboard after reload', function () {
  let driver;

  before(async function () {
    driver = await getDriver();
  });

  it('dashboard widgets stay visible after page reload', async function () {
    const dashboards = new DashboardsPage(driver);
    await dashboards.openDashboard('My First Dashboard');
    const before = await dashboards.widgetCount();
    assert.equal(before > 0, true, 'Expected widgets before reload');

    await driver.navigate().refresh();
    await dashboards.openDashboard('My First Dashboard');

    const after = await dashboards.widgetCount();
    assert.equal(after > 0, true, 'Expected widgets after reload');
    assert.equal(
      await dashboards.pageShows('Deals created this month'),
      true,
      'Expected the Deals created this month metric after reload',
    );
  });
});
