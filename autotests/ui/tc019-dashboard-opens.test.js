const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { DashboardsPage } = require('../../components/dashboardsPage');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-019';

describe('TC-019 Dashboard opens', function () {
  let driver;

  before(async function () {
    driver = await getDriver();
  });

  it('selected dashboard opens and shows Deals by Company', async function () {
    const dashboards = new DashboardsPage(driver);
    await runStep(TC, 1, 'open dashboard', async () => {
      await dashboards.openDashboard('My First Dashboard');
    });

    assert.equal(
      await dashboards.pageShows('Deals by Company'),
      true,
      `${TC} step 2: Deals by Company widget not shown`,
    );
  });
});