const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/session');
const { DashboardsPage } = require('../../components/dashboardsPage');

describe('TC-019 Dashboard opens', function () {
  let driver;

  before(async function () {
    driver = await getDriver();
  });

  it('selected dashboard opens and shows widgets', async function () {
    const dashboards = new DashboardsPage(driver);
    await dashboards.openDashboard('My First Dashboard');

    const widgets = await dashboards.widgetCount();
    assert.equal(widgets > 0, true, 'Expected at least one dashboard widget');
    assert.equal(
      await dashboards.pageShows('Deals by Company'),
      true,
      'Expected the Deals by Company widget',
    );
  });
});
