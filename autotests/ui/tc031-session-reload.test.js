const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { LoginForm } = require('../../components/loginForm');
const { stepFail, runStep } = require('../../lib/stepFail');

const TC = 'TC-031';

describe('TC-031 Session remains after reload on People', function () {
  let driver;

  before(async function () {
    driver = await getDriver();
  });

  it('People list reloads without Welcome', async function () {
    const login = new LoginForm(driver);
    const people = new PeoplePage(driver);

    await runStep(TC, 1, 'open People', async () => {
      await people.open();
    });
    if (!(await login.isCreatePersonAvailable())) {
      stepFail(TC, 1, 'People list or Create Person not available');
    }

    await driver.navigate().refresh();
    await runStep(TC, 2, 'open People after reload', async () => {
      await people.open();
    });

    const url = await driver.getCurrentUrl();
    if (url.includes('/welcome')) {
      stepFail(TC, 2, 'Welcome screen shown after reload');
    }
    assert.equal(url.includes('/welcome'), false, `${TC} step 3: URL still contains /welcome`);

    if (!(await login.isCreatePersonAvailable())) {
      stepFail(TC, 3, 'Create Person not available after reload');
    }
  });
});