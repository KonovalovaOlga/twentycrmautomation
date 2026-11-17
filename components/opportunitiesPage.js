// Opportunities list, record, and stage field.

const { By, until } = require('selenium-webdriver');
const { BASE_URL } = require('../config');
const { firstVisible, openPage } = require('../lib/visible');
const {
  createNamedRecord,
  searchAnyField,
  firstHrefContaining,
  linkTextVisible,
  changeRecordTitle,
} = require('../lib/listActions');
const { CommandMenu } = require('./commandMenu');

const CREATE_OPPORTUNITY_BUTTON = By.css(
  'button[aria-label="Create Opportunity"]',
);

class OpportunitiesPage {
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await openPage(this.driver, '/objects/opportunities', CREATE_OPPORTUNITY_BUTTON);
  }

  async createOpportunityWithName(name) {
    await this.open();
    await createNamedRecord(this.driver, CREATE_OPPORTUNITY_BUTTON, name);
    try {
      await this.driver.wait(
        async () => linkTextVisible(this.driver, name),
        8000,
      );
    } catch {
      await this.open();
    }
  }

  async search(query) {
    await searchAnyField(this.driver, query);
  }

  async opportunityIsVisible(name) {
    return linkTextVisible(this.driver, name);
  }

  async openOpportunity(name) {
    await this.open();
    await this.search(name);
    const href = await this.driver.wait(async () => {
      return firstHrefContaining(this.driver, '/object/opportunity/', name);
    }, 15000);
    await this.driver.get(href);
    await this.driver.wait(until.urlContains('/object/opportunity/'), 15000);
    await this.driver.wait(async () => {
      const pageText = await this.driver.findElement(By.css('body')).getText();
      return pageText.includes(name);
    }, 15000);
  }

  async changeName(oldName, newName) {
    await this.openOpportunity(oldName);
    await changeRecordTitle(this.driver, oldName, newName);
  }

  async changeStage(fromStage, toStage) {
    const stageValue = await firstVisible(
      this.driver,
      By.xpath(`//span[normalize-space()=${JSON.stringify(fromStage)}]`),
      10000,
    );
    await this.driver.actions().doubleClick(stageValue).perform();
    const option = await firstVisible(
      this.driver,
      By.xpath(`//*[normalize-space()=${JSON.stringify(toStage)}]`),
      8000,
    );
    await option.click();
    await this.driver.wait(async () => {
      const pageText = await this.driver.findElement(By.css('body')).getText();
      return pageText.includes(`Stage\n${toStage}`) || pageText.includes(toStage);
    }, 15000);
  }

  async stageIs(stageName) {
    const pageText = await this.driver.findElement(By.css('body')).getText();
    return pageText.includes(`Stage\n${stageName}`);
  }

  async deleteOpportunity(name) {
    await this.openOpportunity(name);
    const menu = new CommandMenu(this.driver);
    await menu.deleteCurrentRecord('Delete Opportunity');
  }
}

module.exports = { OpportunitiesPage };
