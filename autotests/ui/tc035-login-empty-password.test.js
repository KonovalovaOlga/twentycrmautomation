const { createDriver, quitDriver } = require('../../lib/browser');
const { LoginForm } = require('../../components/loginForm');
const { requireEnv } = require('../../config');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-035';

describe('TC-035 Empty password blocks sign in', function () {
  let driver;

  before(async function () {
    driver = await createDriver();
  });

  after(async function () {
    await quitDriver(driver);
  });

  it('empty password does not open People', async function () {
    const login = new LoginForm(driver);
    const email = requireEnv('TWENTY_EMAIL');
    await runStep(TC, 1, 'reach password step', async () => {
      await login.welcomeToPasswordStep(TC, email);
    });
    await runStep(TC, 2, 'submit empty password', async () => {
      await login.fillPasswordAndSignIn('');
    });
    await login.assertSignInBlocked(TC, 3);
  });
});