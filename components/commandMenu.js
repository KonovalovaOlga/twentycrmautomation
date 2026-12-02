// Top-right Command Menu (search + Delete Person / Company / …).

const { By, Key } = require('selenium-webdriver');
const { clickVisible, firstVisible } = require('../lib/visible');

const COMMAND_MENU_BUTTON = By.css('button[aria-label="Command Menu"]');
const COMMAND_SEARCH_INPUT = By.css(
  '[data-testid="side-panel-focus"], input[aria-label="Search"], input[placeholder="Type anything..."]',
);

class CommandMenu {
  constructor(driver) {
    this.driver = driver;
  }

  async waitUntilReady() {
    try {
      await firstVisible(this.driver, COMMAND_MENU_BUTTON, 10000);
      return;
    } catch {
      await this.driver.actions().sendKeys(Key.ESCAPE).perform();
    }
    try {
      await firstVisible(this.driver, COMMAND_MENU_BUTTON, 8000);
    } catch {
      await this.driver.navigate().refresh();
      await firstVisible(this.driver, COMMAND_MENU_BUTTON, 15000);
    }
  }

  async open({ keepSelection = false } = {}) {
    if (!keepSelection) {
      await this.driver.actions().sendKeys(Key.ESCAPE).perform();
      await this.waitUntilReady();
    }
    await clickVisible(this.driver, COMMAND_MENU_BUTTON, 15000);
    return firstVisible(this.driver, COMMAND_SEARCH_INPUT, 10000);
  }

  actionLocator(optionLabel) {
    const label = JSON.stringify(optionLabel);
    return By.xpath(
      `//*[(self::button or self::a or @role='button' or @role='menuitem')][normalize-space()=${label} or contains(normalize-space(), ${label})] | //*[normalize-space()=${label}]`,
    );
  }

  async hasVisibleAction(optionLabel, timeoutMs = 10000) {
    try {
      await firstVisible(this.driver, this.actionLocator(optionLabel), timeoutMs);
      return true;
    } catch {
      return false;
    }
  }

  async clickAction(optionLabel) {
    const option = await firstVisible(
      this.driver,
      this.actionLocator(optionLabel),
      10000,
    );
    await option.click();
  }

  async chooseAction(searchText, optionLabel, { keepSelection = false } = {}) {
    const search = await this.open({ keepSelection });
    await search.click();
    await search.clear();
    await search.sendKeys(searchText);
    await this.clickAction(optionLabel);
  }

  async deleteCurrentRecord(deleteButtonText) {
    const search = await this.open();
    await search.click();
    await search.sendKeys('Delete');

    const deleteButton = await firstVisible(
      this.driver,
      By.xpath(
        `//*[@data-testid="side-panel-focus"]/ancestor::*[.//button[normalize-space()=${JSON.stringify(deleteButtonText)}]][1]//button[normalize-space()=${JSON.stringify(deleteButtonText)}]`,
      ),
      10000,
    );
    await deleteButton.click();

    await this.driver.wait(async () => {
      const body = await this.driver.findElement(By.css('body')).getText();
      return /has been deleted/i.test(body);
    }, 15000);
  }
}

module.exports = { CommandMenu };