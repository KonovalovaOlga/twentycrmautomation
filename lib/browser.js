// One Chrome window for all UI tests. We log in once and reuse it
// so every test does not spend a minute on the welcome screen.

const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const { LoginForm } = require('../components/loginForm');
const { HEADLESS } = require('../config');

let driver;

async function buildDriver() {
  const options = new chrome.Options();
  options.addArguments('--window-size=1440,1000');
  options.addArguments('--disable-notifications');
  options.excludeSwitches('enable-automation');
  if (HEADLESS) {
    options.addArguments('--headless=new');
  }
  return new Builder().forBrowser('chrome').setChromeOptions(options).build();
}

async function getDriver() {
  if (!driver) {
    driver = await buildDriver();
    const login = new LoginForm(driver);
    try {
      await login.signInFresh();
    } catch (error) {
      await driver.quit().catch(() => {});
      driver = null;
      throw error;
    }
    return driver;
  }

  const login = new LoginForm(driver);
  try {
    if (!(await login.isSignedIn())) {
      await login.signIn();
    }
  } catch (error) {
    await driver.quit().catch(() => {});
    driver = null;
    throw error;
  }

  return driver;
}

async function closeDriver() {
  if (!driver) {
    return;
  }
  await driver.quit();
  driver = null;
}

// Extra window for login/guest flows. Does not replace the shared UI session.
async function createDriver() {
  return buildDriver();
}

async function quitDriver(instance) {
  if (!instance) {
    return;
  }
  await instance.quit();
}

module.exports = { getDriver, closeDriver, createDriver, quitDriver };
