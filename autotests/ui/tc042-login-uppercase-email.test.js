const assert = require('node:assert/strict');
const { createDriver, quitDriver } = require('../../lib/browser');
const { LoginForm } = require('../../components/loginForm');
const { PeoplePage } = require('../../components/peoplePage');
const { requireEnv, BASE_URL } = require('../../config');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-042';

describe('TC-042 Uppercase email signs in', function () {
  let driver;

  before(async function () {
    driver = await createDriver();
  });

  after(async function () {
    await quitDriver(driver);
  });

  it('uppercase email reaches People', async function () {
    const email = requireEnv('TWENTY_EMAIL').toUpperCase();
    const password = requireEnv('TWENTY_PASSWORD');
    const login = new LoginForm(driver);
    await runStep(TC, 1, 'sign in with uppercase email', async () => {
      await login.signInThroughWelcome(TC, email, password);
    });
    await driver.get(`${BASE_URL}/objects/people`);
    await runStep(TC, 4, 'open People', async () => {
      await new PeoplePage(driver).open();
    });
    assert.equal(
      await login.isCreatePersonAvailable(),
      true,
      `${TC} step 4: Create Person not visible`,
    );
  });
});