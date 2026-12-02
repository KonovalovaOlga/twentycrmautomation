const assert = require('node:assert/strict');
const { createDriver, quitDriver } = require('../../lib/browser');
const { LoginForm } = require('../../components/loginForm');
const { PeoplePage } = require('../../components/peoplePage');
const { requireEnv } = require('../../config');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-030';

describe('TC-030 Valid credentials open People', function () {
  let driver;

  before(async function () {
    driver = await createDriver();
  });

  after(async function () {
    await quitDriver(driver);
  });

  it('Welcome sign-in opens People with Create Person', async function () {
    const email = requireEnv('TWENTY_EMAIL');
    const password = requireEnv('TWENTY_PASSWORD');
    const login = new LoginForm(driver);

    await login.signInThroughWelcome(TC, email, password);

    const people = new PeoplePage(driver);
    await runStep(TC, 5, 'open People', async () => {
      await people.open();
    });
    assert.equal(
      await login.isCreatePersonAvailable(),
      true,
      `${TC} step 5: Create Person not visible on People`,
    );
  });
});