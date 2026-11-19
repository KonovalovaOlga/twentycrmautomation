// Tiny UI helpers: wait until something is on screen, then click or open a page.
// Selenium findElement is not enough — Twenty often has hidden copies of the same button.

const { Key, until } = require('selenium-webdriver');
const { BASE_URL } = require('../config');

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

// Match visible text inside a scoped locator (open listbox, title bar, …).
// Do not use a page-wide normalize-space() XPath for this — it can hit Notes.
async function firstDisplayedWithText(
  driver,
  locator,
  text,
  timeoutMs = 20000,
  { exact = false } = {},
) {
  return driver.wait(async () => {
    const elements = await driver.findElements(locator);
    for (const element of elements) {
      try {
        if (!(await element.isDisplayed()) || !(await element.isEnabled())) {
          continue;
        }
        const value = (await element.getText()).replace(/\s+/g, ' ').trim();
        if (exact ? value === text : value.includes(text)) {
          return element;
        }
      } catch (error) {
        if (error.name !== 'StaleElementReferenceError') {
          throw error;
        }
      }
    }
    return false;
  }, timeoutMs);
}

// ESC first: a leftover modal/menu blocks the next screen.
// If the page still is not ready, refresh once and wait again.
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

module.exports = { firstVisible, clickVisible, firstDisplayedWithText, openPage };
