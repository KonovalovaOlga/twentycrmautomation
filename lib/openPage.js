const { Key } = require('selenium-webdriver');
const { BASE_URL } = require('../config');
const { firstVisible } = require('./elements');

async function openPage(driver, path, readyLocator) {
  await driver.actions().sendKeys(Key.ESCAPE).perform();
  await driver.get(`${BASE_URL}${path}`);
  try {
    await firstVisible(driver, readyLocator, 15000);
  } catch {
    await driver.actions().sendKeys(Key.ESCAPE).perform();
    await driver.navigate().refresh();
    await firstVisible(driver, readyLocator, 25000);
  }
}

module.exports = { openPage };
