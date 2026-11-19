// Dashboards list and a dashboard with widgets.

const { By, until } = require('selenium-webdriver');
const { firstVisible, openPage } = require('../lib/visible');
const { firstHrefContaining } = require('../lib/listActions');

const CREATE_DASHBOARD_BUTTON = By.css(
  'button[aria-label="Create Dashboard"]',
);
const WIDGET_HEADER = By.css('.widget-card-header');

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
