const { createDriver, quitDriver } = require('../../lib/browser');
const { LoginForm } = require('../../components/loginForm');
const { BASE_URL } = require('../../config');
const { stepFail } = require('../../lib/stepFail');

const TC = 'TC-047';

describe('TC-047 Guest deep link to People', function () {
  let driver;

  before(async function () {
    driver = await createDriver();
    await driver.manage().deleteAllCookies();
  });

  after(async function () {
    await quitDriver(driver);
  });

  it('Unauthenticated user cannot use Create Person', async function () {
    await driver.get(`${BASE_URL}/objects/people`);

    const login = new LoginForm(driver);
    const state = await login.waitForAuthState(20000);
    if (state === 'signed') {
      stepFail(TC, 1, 'guest expected but session is signed in');
    }

    if (await login.isCreatePersonAvailable()) {
      stepFail(TC, 3, 'Create Person must not be available for guest');
    }

    const url = await driver.getCurrentUrl();
    if (!url.includes('/welcome') && state !== 'guest') {
      stepFail(TC, 2, 'expected Welcome flow or guest state');
    }
  });
});