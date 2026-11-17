const { buildDriver } = require('./driver');
const { LoginForm } = require('../components/loginForm');

let driver;

async function getDriver() {
  if (!driver) {
    driver = await buildDriver();
    const login = new LoginForm(driver);
    await login.signIn();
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
