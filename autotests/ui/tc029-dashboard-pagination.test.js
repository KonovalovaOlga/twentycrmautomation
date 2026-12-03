const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { BASE_URL } = require('../../config');
const { DashboardsPage } = require('../../components/dashboardsPage');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-029';

function configuredDashboardPath() {
  const raw = String(process.env.TWENTY_DASHBOARD_PAGINATION_URL || '').trim();
  if (!raw || raw.includes('{') || raw.includes('}')) {
    return '';
  }
  return raw;
}

// Six company names in widget order. Source: TWENTY_DASHBOARD_PAGINATION_COMPANIES
// (comma-separated), matching the dashboard's saved company list widget.
function expectedCompanyNames() {
  return String(process.env.TWENTY_DASHBOARD_PAGINATION_COMPANIES || '')
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);
}

describe('TC-029 Dashboard custom pagination', function () {
  let driver;
  let dashboardPath;
  let dashboards;
  let expected;

  before(function () {
    dashboardPath = configuredDashboardPath();
    if (!dashboardPath) {
      this.skip(`${TC}: set TWENTY_DASHBOARD_PAGINATION_URL in .env`);
    }
    expected = expectedCompanyNames();
  });

  before(async function () {
    if (!dashboardPath) {
      return;
    }
    driver = await getDriver();
    dashboards = new DashboardsPage(driver);
    const url = dashboardPath.startsWith('http')
      ? dashboardPath
      : `${BASE_URL}${dashboardPath}`;
    await driver.get(url);
  });

  it('paginates six QA companies as five on page 1 and one on page 2', async function () {
    await runStep(TC, 1, 'dashboard record loaded', async () => {
      await dashboards.waitForDashboardRecord();
    });

    assert.equal(
      await dashboards.companyListWidgetIsVisible(),
      true,
      `${TC} step 1: Company list widget is missing`,
    );
    assert.equal(
      await dashboards.nextIsVisibleInCompanyListWidget(),
      true,
      `${TC} step 1: Next is missing from the company list widget`,
    );

    assert.equal(
      expected.length,
      6,
      `${TC}: set TWENTY_DASHBOARD_PAGINATION_COMPANIES to six company names in widget order`,
    );
    const page1Expected = expected.slice(0, 5);
    const page2Expected = expected.slice(5);

    const page1 = await dashboards.waitUntilCompanyRowCount(5);
    assert.deepEqual(
      page1,
      page1Expected,
      `${TC} step 2: page 1 names must match the fixture in order, got ${page1.join(', ')}`,
    );

    await runStep(TC, 3, 'click Next', async () => {
      await dashboards.clickNextOnCompanyList();
    });

    const page2 = await dashboards.waitUntilCompanyRowCount(1);
    assert.deepEqual(
      page2,
      page2Expected,
      `${TC} step 4: page 2 must show only ${page2Expected[0]}, got ${page2.join(', ')}`,
    );
  });
});
