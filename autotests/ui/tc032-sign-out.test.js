const { createDriver, quitDriver } = require('../../lib/browser');
const { LoginForm } = require('../../components/loginForm');
const { PeoplePage } = require('../../components/peoplePage');
const { requireEnv, BASE_URL } = require('../../config');
const { stepFail } = require('../../lib/stepFail');

const TC = 'TC-032';

describe('TC-032 Sign out returns to Welcome', function () {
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

  it('Sign out blocks Create Person until sign-in again', async function () {
    const login = new LoginForm(driver);
    await login.signOut();

    const url = await driver.getCurrentUrl();
    if (!url.includes('/welcome')) {
      stepFail(TC, 2, 'not on /welcome after Sign out');
    }

    await driver.get(`${BASE_URL}/objects/people`);
    const state = await login.waitForAuthState(15000);
    if (state === 'signed') {
      stepFail(TC, 4, 'signed in on People deep link without login');
    }
    if (await login.isCreatePersonAvailable()) {
      stepFail(TC, 4, 'Create Person visible for guest');
    }

    await peopleSafeOpen(driver, login);
    if (await login.isCreatePersonAvailable()) {
      stepFail(TC, 4, 'Create Person still visible after opening People as guest');
    }
  });
});

async function peopleSafeOpen(driver, login) {
  try {
    await new PeoplePage(driver).open();
  } catch {
    if (await login.isCreatePersonAvailable()) {
      throw new Error(`${TC} step 4: People open failed but Create Person is visible`);
    }
  }
}