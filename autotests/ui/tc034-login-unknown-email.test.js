const { createDriver, quitDriver } = require('../../lib/browser');
const { LoginForm } = require('../../components/loginForm');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-034';
const UNKNOWN_EMAIL = 'qa.unknown.signin@example.com';

describe('TC-034 Unknown email blocks sign in', function () {
  let driver;

  before(async function () {
    driver = await createDriver();
  });

  after(async function () {
    await quitDriver(driver);
  });

  it('unknown email does not open People', async function () {
    const login = new LoginForm(driver);
    await runStep(TC, 1, 'enter unknown email', async () => {
      await login.welcomeToPasswordStep(TC, UNKNOWN_EMAIL);
    });
    await runStep(TC, 2, 'password and sign-in attempt', async () => {
      await login.fillPassword('any-password-not-real');
      await login.submitSignInIfShown();
    });
    await login.assertSignInBlocked(TC, 3);
  });
});