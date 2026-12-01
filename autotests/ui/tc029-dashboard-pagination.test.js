const assert = require('node:assert/strict');
const { By } = require('selenium-webdriver');
const { getDriver } = require('../../lib/browser');
const { BASE_URL } = require('../../config');
const { firstVisible } = require('../../lib/visible');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-029';
const NEXT_BUTTON = By.xpath(
  "//button[contains(.,'Next') or @aria-label='Next' or normalize-space()='Next']",
);
const ROW_NAME = By.css("table tbody tr a, [role='row'] a");

describe('TC-029 Dashboard custom pagination', function () {
  let driver;
  let dashboardPath;

  before(function () {
    dashboardPath = process.env.TWENTY_DASHBOARD_PAGINATION_URL;
    if (!dashboardPath) {
      this.skip(`${TC}: set TWENTY_DASHBOARD_PAGINATION_URL in .env`);
    }
  });

  before(async function () {
    driver = await getDriver();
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
    await runStep(TC, 1, 'dashboard company list visible', async () => {
      await firstVisible(driver, NEXT_BUTTON, 20000);
    });

    const page1 = await visibleCompanyNames();
    assert.equal(
      page1.length,
      5,
      `${TC} step 2: page 1 must show exactly 5 companies, got ${page1.length}: ${page1.join(', ')}`,
    );

    await runStep(TC, 3, 'click Next', async () => {
      const next = await firstVisible(driver, NEXT_BUTTON, 10000);
      await next.click();
    });

    const page2 = await visibleCompanyNames();
    assert.equal(
      page2.length,
      1,
      `${TC} step 4: page 2 must show exactly 1 company, got ${page2.length}: ${page2.join(', ')}`,
    );
  });
});