// Settings workspace navigation (Admin / Member).

const { By, until } = require('selenium-webdriver');
const { BASE_URL } = require('../config');
const { firstVisible, clickVisible, firstDisplayedWithText, openPage } = require('../lib/visible');

const SETTINGS_PATH = '/settings';
const CREATE_API_KEY = By.xpath(
  "//*[self::a or self::button][contains(normalize-space(.),'Create API key') or contains(normalize-space(.),'+ API key')]",
);

class SettingsPage {
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await openPage(
      this.driver,
      SETTINGS_PATH,
      By.xpath("//nav | //aside | //*[normalize-space()='Settings']"),
    );
  }

  async openPath(pathSegment) {
    await this.driver.get(`${BASE_URL}${pathSegment}`);
    await this.driver.wait(until.urlContains(pathSegment.split('/').pop()), 15000);
  }

  async openMembers() {
    await this.open();
    try {
      await clickVisible(
        this.driver,
        By.css('a[href*="members"]'),
        10000,
      );
    } catch {
      await this.openPath('/settings/members');
    }
    await this.driver.wait(until.urlContains('members'), 15000);
    await this.driver.wait(async () => {
      return (
        (await this.inviteControlIsVisible()) ||
        (await this.membersListShowsRole('Admin'))
      );
    }, 15000);
  }

  async openDevelopersApi() {
    await this.open();
    try {
      await clickVisible(
        this.driver,
        By.css('a[href*="developers"]'),
        10000,
      );
    } catch {
      await this.openPath('/settings/developers');
    }
    try {
      await clickVisible(
        this.driver,
        By.xpath("//a[contains(@href,'api') or contains(.,'API')]"),
        10000,
      );
    } catch {
      await this.openPath('/settings/developers/api');
    }
  }

  async bodyIncludes(text) {
    const body = await this.driver.findElement(By.css('body')).getText();
    return body.includes(text);
  }

  async headingIncludes(text) {
    const locators = [
      By.css('[data-testid="top-bar-title"]'),
      By.css('h1'),
      By.css('h2'),
    ];
    for (const locator of locators) {
      const nodes = await this.driver.findElements(locator);
      for (const node of nodes) {
        try {
          if (
            (await node.isDisplayed()) &&
            (await node.getText()).includes(text)
          ) {
            return true;
          }
        } catch (error) {
          if (error.name !== 'StaleElementReferenceError') {
            throw error;
          }
        }
      }
    }
    return false;
  }

  async membersListShowsRole(role) {
    return this.driver.executeScript(
      `
      const role = arguments[0];
      const main =
        document.querySelector('main') ||
        document.querySelector('[data-testid="settings-content"]') ||
        document.body;
      const text = (main.innerText || '').replace(/\\s+/g, ' ');
      if (text.includes('Admin Panel') && !text.replace('Admin Panel', '').includes(role)) {
        return false;
      }
      return text.includes(role);
      `,
      role,
    );
  }

  async inviteControlIsVisible() {
    const locators = [
      By.xpath("//button[contains(normalize-space(),'Invite')]"),
      By.xpath("//a[contains(normalize-space(),'Invite')]"),
    ];
    for (const locator of locators) {
      const nodes = await this.driver.findElements(locator);
      for (const node of nodes) {
        try {
          if (await node.isDisplayed()) {
            return true;
          }
        } catch (error) {
          if (error.name !== 'StaleElementReferenceError') {
            throw error;
          }
        }
      }
    }
    return false;
  }

  async numberFormatShows(text) {
    try {
      const control = await firstVisible(
        this.driver,
        By.xpath(
          `//*[normalize-space()='Number format']/following::*[contains(normalize-space(), ${JSON.stringify(text)})][1]`,
        ),
        5000,
      );
      return (await control.getText()).includes(text);
    } catch {
      return false;
    }
  }

  async isCreateApiKeyVisible() {
    try {
      await firstVisible(this.driver, CREATE_API_KEY, 5000);
      return true;
    } catch {
      return false;
    }
  }

  async hasNavLink(label) {
    try {
      await firstVisible(
        this.driver,
        By.xpath(`//a[contains(normalize-space(),${JSON.stringify(label)})]`),
        3000,
      );
      return true;
    } catch {
      return false;
    }
  }

  async openExperience() {
    await this.driver.get(`${BASE_URL}/settings/experience`);
    await firstVisible(
      this.driver,
      By.xpath("//*[normalize-space()='Number format']"),
      20000,
    );
  }

  async selectNumberFormatCommasAndDot() {
    await this.openExperience();
    await clickVisible(
      this.driver,
      By.xpath(
        "//*[normalize-space()='Number format']/following::*[contains(normalize-space(), '1,234.56') or contains(normalize-space(), 'System settings')][1]",
      ),
    );
    const option = await firstDisplayedWithText(
      this.driver,
      By.css('button[data-dropdown-item], [role="listbox"] [role="option"]'),
      'Commas and dot',
      10000,
    );
    await option.click();
    await this.driver.wait(async () => {
      const body = await this.driver.findElement(By.css('body')).getText();
      return body.includes('1,234.56') && !body.includes('Spaces and comma');
    }, 10000);
  }

  async openOpportunityAmountField() {
    await this.driver.get(`${BASE_URL}/settings/objects`);
    await clickVisible(
      this.driver,
      By.css('a[href$="/settings/objects/opportunities"]'),
    );
    await clickVisible(
      this.driver,
      By.css('a[href$="/settings/objects/opportunities/amount"]'),
    );
    await this.driver.wait(until.urlContains('/settings/objects/opportunities/amount'), 15000);
    await this.driver.wait(async () => {
      const body = await this.driver.findElement(By.css('body')).getText();
      return body.includes('Default Value') && body.includes('Amount');
    }, 15000);
  }

  async setOpportunityAmountDecimals(decimals) {
    await this.openOpportunityAmountField();
    await this.#ensureAmountFormatFull();
    await this.driver.wait(async () => {
      const body = await this.driver.findElement(By.css('body')).getText();
      return body.includes('Number of decimals');
    }, 10000);

    await this.driver.wait(async () => {
      const current = await this.#readAmountDecimals();
      if (current === decimals) {
        return true;
      }
      if (current == null) {
        return false;
      }
      const label = current > decimals ? 'Decrease value' : 'Increase value';
      await clickVisible(this.driver, By.css(`button[aria-label="${label}"]`));
      return false;
    }, 15000);

    await this.#saveSettingsIfDirty();
    const saved = await this.#readAmountDecimals();
    if (saved !== decimals) {
      throw new Error(`Number of decimals is ${saved}, expected ${decimals}`);
    }
  }

  async #ensureAmountFormatFull() {
    const current = await this.#amountFormatValue();
    if (current === 'Full') {
      return;
    }
    await this.#selectAmountFormat('Full');
  }

  async #amountFormatValue() {
    const value = await firstVisible(
      this.driver,
      By.xpath(
        "//*[normalize-space()='Format']/following::*[normalize-space()='Short' or normalize-space()='Full'][1]",
      ),
      10000,
    );
    return (await value.getText()).replace(/\s+/g, ' ').trim();
  }

  async #selectAmountFormat(format) {
    const value = await firstVisible(
      this.driver,
      By.xpath(
        "//*[normalize-space()='Format']/following::*[normalize-space()='Short' or normalize-space()='Full'][1]",
      ),
      10000,
    );
    await this.driver.executeScript(
      'arguments[0].scrollIntoView({block: "center"});',
      value,
    );
    await value.click();
    const option = await firstDisplayedWithText(
      this.driver,
      By.css('button[data-dropdown-item], [role="listbox"] [role="option"]'),
      format,
      8000,
      { exact: true },
    );
    await option.click();
    await this.driver.wait(async () => (await this.#amountFormatValue()) === format, 10000);
  }

  async #readAmountDecimals() {
    return this.driver.executeScript(() => {
      const increase = [...document.querySelectorAll('button[aria-label="Increase value"]')].find(
        (node) => node.offsetParent,
      );
      if (!increase) {
        return null;
      }
      const root = increase.parentElement;
      const input = root?.querySelector('input');
      if (input && input.value !== '') {
        return Number(input.value);
      }
      const match = (root?.innerText || '').match(/\d+/);
      return match ? Number(match[0]) : null;
    });
  }

  async #saveSettingsIfDirty() {
    const saveLocator = By.xpath("//button[normalize-space()='Save']");
    const buttons = await this.driver.findElements(saveLocator);
    let dirty = false;
    for (const button of buttons) {
      try {
        if ((await button.isDisplayed()) && (await button.isEnabled())) {
          dirty = true;
          await this.driver.executeScript(
            'arguments[0].scrollIntoView({block: "center"});',
            button,
          );
          await button.click();
          break;
        }
      } catch (error) {
        if (error.name !== 'StaleElementReferenceError') {
          throw error;
        }
      }
    }
    if (!dirty) {
      return;
    }
    await this.driver.wait(async () => {
      const remaining = await this.driver.findElements(saveLocator);
      for (const button of remaining) {
        try {
          if ((await button.isDisplayed()) && (await button.isEnabled())) {
            return false;
          }
        } catch (error) {
          if (error.name !== 'StaleElementReferenceError') {
            throw error;
          }
        }
      }
      return true;
    }, 15000);
  }
}

module.exports = { SettingsPage };