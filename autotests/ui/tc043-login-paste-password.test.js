const assert = require('node:assert/strict');
const { By, until } = require('selenium-webdriver');
const { createDriver, quitDriver } = require('../../lib/browser');
const { LoginForm } = require('../../components/loginForm');
const { PeoplePage } = require('../../components/peoplePage');
const { requireEnv } = require('../../config');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-043';
const SIGN_IN_BUTTON = By.xpath("//button[contains(.,'Sign in')]");

describe('TC-043 Password paste signs in', function () {
  let driver;

  before(async function () {
    driver = await createDriver();
  });

  after(async function () {
    await quitDriver(driver);
  });

  it('password entry completes sign-in to People', async function () {
    const email = requireEnv('TWENTY_EMAIL');
    const password = requireEnv('TWENTY_PASSWORD');
    const login = new LoginForm(driver);
    await runStep(TC, 1, 'reach password field', async () => {
      await login.welcomeToPasswordStep(TC, email);
    });
    await runStep(TC, 2, 'paste password', async () => {
      const field = await login.pastePassword(password);
      const masked = await field.getAttribute('value');
      assert.equal(
        masked?.length,
        password.length,
        `${TC} step 2: pasted password length mismatch`,
      );
      await driver.wait(until.elementLocated(SIGN_IN_BUTTON), 10000);
      await driver.findElement(SIGN_IN_BUTTON).click();
    });
    await driver.wait(async () => {
      const url = await driver.getCurrentUrl();
      return !url.includes('/welcome');
    }, 30000);
    await runStep(TC, 4, 'open People', async () => {
      await new PeoplePage(driver).open();
    });
    assert.equal(await login.isCreatePersonAvailable(), true, `${TC} step 4: Create Person not visible`);
  });
});