// Dashboards list and a dashboard with widgets.

const { By, until } = require('selenium-webdriver');
const { firstVisible, openPage } = require('../lib/visible');
const { firstHrefContaining } = require('../lib/listActions');

const CREATE_DASHBOARD_BUTTON = By.css(
  'button[aria-label="Create Dashboard"]',
);
const WIDGET_HEADER = By.css('.widget-card-header');
const DASHBOARD_TITLE = By.css('[data-testid="top-bar-title"]');
const COMPANY_LIST_WIDGET = By.css('.widget:has(table)');
const WIDGET_ROW_LINKS = By.css("table tbody tr a, [role='grid'] [role='row'] a");
const NEXT_IN_WIDGET = By.xpath(
  ".//button[contains(.,'Next') or @aria-label='Next' or normalize-space()='Next']",
);

class DashboardsPage {
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await openPage(this.driver, '/objects/dashboards', CREATE_DASHBOARD_BUTTON);
  }

  async openDashboard(name) {
    await this.open();
    const href = await this.driver.wait(async () => {
      return firstHrefContaining(this.driver, '/object/dashboard/', name);
    }, 15000);
    await this.driver.get(href);
    await this.driver.wait(until.urlContains('/object/dashboard/'), 15000);
    await this.waitUntilLoaded();
  }

  async waitUntilLoaded() {
    await firstVisible(this.driver, WIDGET_HEADER, 20000);
  }

  async waitForDashboardRecord() {
    await this.driver.wait(until.urlContains('/object/dashboard/'), 15000);
    await firstVisible(this.driver, DASHBOARD_TITLE, 15000);
  }

  async companyListWidget() {
    return firstVisible(this.driver, COMPANY_LIST_WIDGET, 10000);
  }

  async companyListWidgetIsVisible() {
    try {
      await this.companyListWidget();
      return true;
    } catch {
      return false;
    }
  }

  async nextIsVisibleInCompanyListWidget() {
    try {
      const widget = await this.companyListWidget();
      const buttons = await widget.findElements(NEXT_IN_WIDGET);
      for (const button of buttons) {
        if ((await button.isDisplayed()) && (await button.isEnabled())) {
          return true;
        }
      }
      return false;
    } catch {
      return false;
    }
  }

  async clickNextOnCompanyList() {
    const widget = await this.companyListWidget();
    const buttons = await widget.findElements(NEXT_IN_WIDGET);
    for (const button of buttons) {
      if ((await button.isDisplayed()) && (await button.isEnabled())) {
        await this.driver.executeScript(
          'arguments[0].scrollIntoView({block: "center"});',
          button,
        );
        await button.click();
        return;
      }
    }
    throw new Error('Next is missing from the company list widget');
  }

  async visibleCompanyNames() {
    const widget = await this.companyListWidget();
    const links = await widget.findElements(WIDGET_ROW_LINKS);
    const names = [];
    for (const link of links) {
      if (await link.isDisplayed()) {
        const text = (await link.getText()).replace(/\s+/g, ' ').trim();
        if (text) {
          names.push(text);
        }
      }
    }
    return names;
  }

  async waitUntilCompanyRowCount(count) {
    try {
      await this.driver.wait(async () => {
        const names = await this.visibleCompanyNames();
        return names.length === count;
      }, 15000);
    } catch {
      // Caller compares names and reports unexpected rows.
    }
    return this.visibleCompanyNames();
  }

  async pageShows(text) {
    const headers = await this.driver.findElements(WIDGET_HEADER);
    for (const header of headers) {
      try {
        if (
          (await header.isDisplayed()) &&
          (await header.getText()).includes(text)
        ) {
          return true;
        }
      } catch (error) {
        if (error.name !== 'StaleElementReferenceError') {
          throw error;
        }
      }
    }
    return false;
  }
}

module.exports = { DashboardsPage };
