const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { DashboardsPage } = require('../../components/dashboardsPage');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-020';

describe('TC-020 Named widget after reload', function () {
  let driver;

  before(async function () {
    driver = await getDriver();
  });

  it('named widget is still shown after page reload', async function () {
    const dashboards = new DashboardsPage(driver);
    await runStep(TC, 1, 'open dashboard', async () => {
      await dashboards.openDashboard('My First Dashboard');
    });
    assert.equal(
      await dashboards.pageShows('Deals created this month'),
      true,
      `${TC} step 2: Deals created this month not shown before reload`,
    );

    await driver.navigate().refresh();
    await dashboards.waitUntilLoaded();

    assert.equal(
      await dashboards.pageShows('Deals created this month'),
      true,
      `${TC} step 3: Deals created this month not shown after reload`,
    );
  });
});