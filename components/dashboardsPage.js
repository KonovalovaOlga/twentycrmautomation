// Dashboards list and a dashboard with widgets.

const { By, until } = require('selenium-webdriver');
const { BASE_URL } = require('../config');
const { firstVisible, openPage } = require('../lib/visible');
const { firstHrefContaining } = require('../lib/listActions');

const CREATE_DASHBOARD_BUTTON = By.css(
  'button[aria-label="Create Dashboard"]',
);
const WIDGET = By.css('.widget');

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
    await firstVisible(this.driver, WIDGET, 20000);
  }

  async widgetCount() {
    const widgets = await this.driver.findElements(WIDGET);
    let count = 0;
    for (const widget of widgets) {
      if (await widget.isDisplayed()) {
        count += 1;
      }
    }
    return count;
  }

  async pageShows(text) {
    const pageText = await this.driver.findElement(By.css('body')).getText();
    return pageText.includes(text);
  }
}

module.exports = { DashboardsPage };
