const assert = require('node:assert/strict');
const { createDriver, quitDriver } = require('../../lib/browser');
const { LoginForm } = require('../../components/loginForm');
const { PeoplePage } = require('../../components/peoplePage');
const { requireEnv } = require('../../config');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-045';

describe('TC-045 Email with spaces signs in', function () {
  let driver;

  before(async function () {
    driver = await createDriver();
  });

  after(async function () {
    await quitDriver(driver);
  });

  it('trimmed/spaced email reaches People', async function () {
    const email = ` ${requireEnv('TWENTY_EMAIL')} `;
    const password = requireEnv('TWENTY_PASSWORD');
    const login = new LoginForm(driver);
    await runStep(TC, 1, 'sign in with spaced email', async () => {
      await login.signInThroughWelcome(TC, email, password);
    });
    await runStep(TC, 4, 'open People', async () => {
      await new PeoplePage(driver).open();
    });
    assert.equal(await login.isCreatePersonAvailable(), true, `${TC} step 4: Create Person not visible`);
  });
});