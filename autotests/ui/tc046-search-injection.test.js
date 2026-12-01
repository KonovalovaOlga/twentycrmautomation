const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { LoginForm } = require('../../components/loginForm');
const { runStep, stepFail } = require('../../lib/stepFail');

const TC = 'TC-046';

const INJECTION_QUERY = "' OR '1'='1";

describe('TC-046 Search with SQL-like string', function () {
  let driver;

  before(async function () {
    driver = await getDriver();
  });

  it('People list stays usable after SQL-like search', async function () {
    const people = new PeoplePage(driver);
    const login = new LoginForm(driver);
    await runStep(TC, 1, 'open People', async () => {
      await people.open();
    });
    await runStep(TC, 2, 'search with injection-style query', async () => {
      await people.search(INJECTION_QUERY);
    });

    if (!(await login.isCreatePersonAvailable())) {
      stepFail(TC, 3, 'Create Person not available after injection-style search');
    }

    const safe = await people.searchResultRowsOnlyMatch(INJECTION_QUERY);
    assert.equal(
      safe,
      true,
      `${TC} step 4: unrelated rows returned from injection-style search`,
    );

    await driver.navigate().refresh();
    await runStep(TC, 5, 'open People after reload', async () => {
      await people.open();
    });
    if (!(await login.isCreatePersonAvailable())) {
      stepFail(TC, 6, 'People list not usable after reload');
    }
  });
});