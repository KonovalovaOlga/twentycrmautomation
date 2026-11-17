// One Chrome window for all UI tests. We log in once and reuse it
// so every test does not spend a minute on the welcome screen.

const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const { LoginForm } = require('../components/loginForm');

let driver;

async function buildDriver() {
  const options = new chrome.Options();
  options.addArguments('--window-size=1440,1000');
  options.addArguments('--disable-notifications');
  options.excludeSwitches('enable-automation');
  return new Builder().forBrowser('chrome').setChromeOptions(options).build();
}

async function getDriver() {
  if (!driver) {
    driver = await buildDriver();
    await new LoginForm(driver).signIn();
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

module.exports = { getDriver, closeDriver };
