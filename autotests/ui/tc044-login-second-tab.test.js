const assert = require('node:assert/strict');
const { createDriver, quitDriver } = require('../../lib/browser');
const { LoginForm } = require('../../components/loginForm');
const { PeoplePage } = require('../../components/peoplePage');
const { requireEnv } = require('../../config');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-044';

describe('TC-044 Second tab reuses session', function () {
  let driver;

  before(async function () {
    driver = await createDriver();
    const email = requireEnv('TWENTY_EMAIL');
    const password = requireEnv('TWENTY_PASSWORD');
    await new LoginForm(driver).signInFromWelcome(email, password);
  });

  after(async function () {
    await quitDriver(driver);
  });

  it('Tab B opens People without Welcome', async function () {
    const login = new LoginForm(driver);
    const people = new PeoplePage(driver);

    await runStep(TC, 1, 'People in tab A', async () => {
      await people.open();
    });
    assert.equal(await login.isCreatePersonAvailable(), true, `${TC} step 1: Create Person in tab A`);

    const tabA = await driver.getWindowHandle();
    await driver.switchTo().newWindow('tab');

    await runStep(TC, 2, 'People in tab B', async () => {
      await people.open();
    });

    const url = await driver.getCurrentUrl();
    assert.equal(url.includes('/welcome'), false, `${TC} step 3: tab B on welcome`);
    assert.equal(await login.isCreatePersonAvailable(), true, `${TC} step 4: Create Person in tab B`);

    await driver.close();
    await driver.switchTo().window(tabA);
  });
});
