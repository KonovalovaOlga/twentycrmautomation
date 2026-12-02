const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { SidebarNav } = require('../../components/sidebarNav');
const { LoginForm } = require('../../components/loginForm');
const { runStep, stepFail } = require('../../lib/stepFail');

const TC = 'TC-050';

describe('TC-050 Sidebar opens object lists', function () {
  let driver;

  before(async function () {
    driver = await getDriver();
  });

  it('Sidebar opens People, Companies, and Opportunities', async function () {
    const nav = new SidebarNav(driver);
    const login = new LoginForm(driver);

    const peoplePath = await nav.openObject('people');
    assert.equal(peoplePath.includes('/objects/people'), true, `${TC} step 1: not on People after sidebar`);
    if (!(await login.isCreatePersonAvailable())) {
      stepFail(TC, 2, 'Create Person not on People');
    }

    await runStep(TC, 3, 'open Companies from sidebar', async () => {
      await nav.openObject('companies');
    });
    let url = await driver.getCurrentUrl();
    assert.equal(url.includes('/objects/companies'), true, `${TC} step 4: not on Companies after sidebar`);

    await runStep(TC, 5, 'open Opportunities from sidebar', async () => {
      await nav.openObject('opportunities');
    });
    url = await driver.getCurrentUrl();
    assert.equal(url.includes('/objects/opportunities'), true, `${TC} step 6: not on Opportunities after sidebar`);
  });
});