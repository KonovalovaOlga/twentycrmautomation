const assert = require('node:assert/strict');
const { By } = require('selenium-webdriver');
const { getDriver } = require('../../lib/browser');
const { BASE_URL } = require('../../config');
const { DashboardsPage } = require('../../components/dashboardsPage');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-029';
const ROW_NAME = By.css("table tbody tr a, [role='row'] a");

function configuredDashboardPath() {
  const raw = String(process.env.TWENTY_DASHBOARD_PAGINATION_URL || '').trim();
  if (!raw || raw.includes('{') || raw.includes('}')) {
    return '';
  }
  return raw;
}

describe('TC-029 Dashboard custom pagination', function () {
  let driver;
  let dashboardPath;
  let dashboards;

  before(function () {
    dashboardPath = configuredDashboardPath();
    if (!dashboardPath) {
      this.skip(`${TC}: set TWENTY_DASHBOARD_PAGINATION_URL in .env`);
    }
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

  async function visibleCompanyNames() {
    const links = await driver.findElements(ROW_NAME);
    const names = [];
    for (const link of links) {
      if (await link.isDisplayed()) {
        const text = (await link.getText()).trim();
        if (text) {
          names.push(text);
        }
      }
    }
    return names;
  }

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

    const page1 = await visibleCompanyNames();
    assert.equal(
      page1.length,
      5,
      `${TC} step 2: page 1 must show exactly 5 companies, got ${page1.length}: ${page1.join(', ')}`,
    );

    await runStep(TC, 3, 'click Next', async () => {
      await dashboards.clickNextOnCompanyList();
    });

    const page2 = await visibleCompanyNames();
    assert.equal(
      page2.length,
      1,
      `${TC} step 4: page 2 must show exactly 1 company, got ${page2.length}: ${page2.join(', ')}`,
    );
  });
});
