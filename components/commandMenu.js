// Top-right Command Menu (search + Delete Person / Company / …).

const { By, Key } = require('selenium-webdriver');
const { clickVisible, firstVisible } = require('../lib/visible');

const COMMAND_MENU_BUTTON = By.css('button[aria-label="Command Menu"]');
const COMMAND_SEARCH_INPUT = By.css(
  '[data-testid="side-panel-focus"], input[aria-label="Search"], input[placeholder*="Type anything"], textarea[placeholder*="Type anything"]',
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

  async isOpen() {
    return this.driver.executeScript(`
      const input = document.querySelector(
        '[data-testid="side-panel-focus"], input[placeholder*="Type anything"], textarea[placeholder*="Type anything"]',
      );
      if (input && input.offsetParent) {
        return true;
      }
      const text = document.body.innerText || '';
      return text.includes('Type anything') || /Selection:\\s*\\d/.test(text);
    `);
  }

  async open({ keepSelection = false } = {}) {
    if (!keepSelection) {
      await this.driver.actions().sendKeys(Key.ESCAPE).perform();
      await this.waitUntilReady();
    }
    if (!(await this.isOpen())) {
      await clickVisible(this.driver, COMMAND_MENU_BUTTON, 15000);
      await this.driver.wait(async () => this.isOpen(), 10000);
    }
    try {
      return await firstVisible(this.driver, COMMAND_SEARCH_INPUT, 3000);
    } catch {
      return this.driver.findElement(By.css('body'));
    }
  }

  actionLocator(optionLabel) {
    const label = JSON.stringify(optionLabel);
    return By.xpath(
      `//*[(self::button or self::a or @role='button' or @role='menuitem')][normalize-space()=${label} or contains(normalize-space(), ${label})] | //*[normalize-space()=${label}]`,
    );
  }

  async hasVisibleAction(optionLabel, timeoutMs = 10000) {
    try {
      await this.driver.wait(async () => this.actionIsDisplayed(optionLabel), timeoutMs);
      return true;
    } catch {
      return false;
    }
  }

  async actionIsDisplayed(optionLabel) {
    return this.driver.executeScript(
      `
      const label = arguments[0];
      const nodes = [...document.querySelectorAll(
        'button, a, [role="button"], [role="menuitem"], [role="option"], li, div, span',
      )];
      return nodes.some((node) => {
        if (!node.offsetParent) {
          return false;
        }
        const text = (node.textContent || '').replace(/\\s+/g, ' ').trim();
        return text === label;
      });
      `,
      optionLabel,
    );
  }

  async clickAction(optionLabel) {
    try {
      const option = await firstVisible(
        this.driver,
        this.actionLocator(optionLabel),
        3000,
      );
      await option.click();
      return;
    } catch {
      // Selection Command Menu items are often not matching the button xpath.
    }
    const clicked = await this.driver.executeScript(
      `
      const label = arguments[0];
      const nodes = [...document.querySelectorAll(
        'button, a, [role="button"], [role="menuitem"], [role="option"], li, div, span',
      )];
      const match = nodes.find((node) => {
        if (!node.offsetParent) {
          return false;
        }
        const text = (node.textContent || '').replace(/\\s+/g, ' ').trim();
        return text === label;
      });
      if (!match) {
        return false;
      }
      match.click();
      return true;
      `,
      optionLabel,
    );
    if (!clicked) {
      throw new Error(`Command Menu action not found: ${optionLabel}`);
    }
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