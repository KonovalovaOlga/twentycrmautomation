// Left sidebar: jump to People / Companies / Opportunities lists.

const { By, until } = require('selenium-webdriver');
const { clickVisible, firstVisible } = require('../lib/visible');

const OBJECTS = {
  people: {
    path: '/objects/people',
    createButton: By.css('button[aria-label="Create Person"]'),
  },
  companies: {
    path: '/objects/companies',
    createButton: By.css('button[aria-label="Create Company"]'),
  },
  opportunities: {
    path: '/objects/opportunities',
    createButton: By.css('button[aria-label="Create Opportunity"]'),
  },
};

class SidebarNav {
  constructor(driver) {
    this.driver = driver;
  }

  async openObject(key) {
    const target = OBJECTS[key];
    if (!target) {
      throw new Error(`Unknown sidebar object: ${key}`);
    }

    const link = By.css(`a[href*="${target.path}"]`);
    await clickVisible(this.driver, link, 15000);
    await this.driver.wait(until.urlContains(target.path), 15000);
    await firstVisible(this.driver, target.createButton, 20000);
    return target.path;
  }
}

module.exports = { SidebarNav };