const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { DashboardsPage } = require('../../components/dashboardsPage');

describe('TC-019 Dashboard opens', function () {
  let driver;

  before(async function () {
    driver = await getDriver();
  });

  it('selected dashboard opens and shows Deals by Company', async function () {
    const dashboards = new DashboardsPage(driver);
    await dashboards.openDashboard('My First Dashboard');

    assert.equal(
      await dashboards.pageShows('Deals by Company'),
      true,
      'Expected the Deals by Company widget',
    );
  });
});
