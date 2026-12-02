const assert = require('node:assert/strict');
const { createDriver, quitDriver } = require('../../lib/browser');
const { LoginForm } = require('../../components/loginForm');
const { requireEnv } = require('../../config');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-033';

describe('TC-033 Wrong password blocks sign in', function () {
  let driver;

  before(async function () {
    driver = await createDriver();
  });

  after(async function () {
    await quitDriver(driver);
  });

  it('invalid password does not open People', async function () {
    const login = new LoginForm(driver);
    const email = requireEnv('TWENTY_EMAIL');
    await runStep(TC, 1, 'reach password step', async () => {
      await login.welcomeToPasswordStep(TC, email);
    });
    await runStep(TC, 2, 'submit wrong password', async () => {
      await login.fillPasswordAndSignIn('wrong-password-not-in-env');
    });
    const url = await driver.getCurrentUrl();
    assert.equal(
      url.includes('/welcome'),
      true,
      `${TC} step 3: expected to remain on welcome after wrong password`,
    );
    await login.assertSignInBlocked(TC, 3);
  });
});