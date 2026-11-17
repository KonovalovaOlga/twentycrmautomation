const { until } = require('selenium-webdriver');

async function firstVisible(driver, locator, timeoutMs = 20000) {
  await driver.wait(until.elementLocated(locator), timeoutMs);

  return driver.wait(async () => {
    const elements = await driver.findElements(locator);
    for (const element of elements) {
      if ((await element.isDisplayed()) && (await element.isEnabled())) {
        return element;
      }
    }
    return false;
  }, timeoutMs);
}

async function clickVisible(driver, locator, timeoutMs = 20000) {
  const element = await firstVisible(driver, locator, timeoutMs);
  await driver.executeScript(
    'arguments[0].scrollIntoView({block: "center"});',
    element,
  );
  await driver.wait(until.elementIsVisible(element), 5000);
  await element.click();
  return element;
}

module.exports = { firstVisible, clickVisible };