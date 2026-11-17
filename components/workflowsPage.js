// Workflows: create, trigger, activate.

const { By, until } = require('selenium-webdriver');
const { BASE_URL } = require('../config');
const { firstVisible, clickVisible, openPage } = require('../lib/visible');
const {
  searchAnyField,
  firstHrefContaining,
  linkTextVisible,
  changeRecordTitle,
} = require('../lib/listActions');
const { CommandMenu } = require('./commandMenu');

const CREATE_WORKFLOW_BUTTON = By.css('button[aria-label="Create Workflow"]');

class WorkflowsPage {
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await openPage(this.driver, '/workflows', CREATE_WORKFLOW_BUTTON);
  }

  async createDraft() {
    await this.open();
    await clickVisible(this.driver, CREATE_WORKFLOW_BUTTON, 20000);
    await this.driver.wait(until.urlContains('/workflow/'), 15000);
    await firstVisible(
      this.driver,
      By.xpath("//*[normalize-space()='Add a Trigger']"),
      15000,
    );
  }

  async rename(oldName, newName) {
    await changeRecordTitle(this.driver, oldName, newName);
  }

  async addRecordCreatedTrigger() {
    const trigger = await firstVisible(
      this.driver,
      By.xpath("//*[normalize-space()='Add a Trigger']"),
      10000,
    );
    await trigger.click();
    const option = await firstVisible(
      this.driver,
      By.xpath("//*[normalize-space()='Record is created']"),
      8000,
    );
    await option.click();
    await this.driver.wait(async () => {
      const pageText = await this.driver.findElement(By.css('body')).getText();
      return pageText.includes('Record is created');
    }, 10000);
  }

  async addCreateRecordAction() {
    await clickVisible(
      this.driver,
      By.css('button[aria-label="Add a step"]'),
      10000,
    );
    const createRecord = await firstVisible(
      this.driver,
      By.xpath("//*[normalize-space()='Create Record']"),
      8000,
    );
    await createRecord.click();
    await this.driver.wait(async () => {
      const pageText = await this.driver.findElement(By.css('body')).getText();
      return pageText.includes('Create Record');
    }, 10000);
  }

  async activate() {
    await clickVisible(
      this.driver,
      By.css('button[aria-label="Activate Workflow"]'),
      15000,
    );
    await this.driver.wait(async () => this.isActive(), 15000);
  }

  async isDraft() {
    const pageText = await this.driver.findElement(By.css('body')).getText();
    return pageText.includes('Draft') && !(await this.isActive());
  }

  async isActive() {
    const buttons = await this.driver.findElements(
      By.css('button[aria-label="Deactivate Workflow"]'),
    );
    for (const button of buttons) {
      if (await button.isDisplayed()) {
        return true;
      }
    }
    return false;
  }

  async hasActivateControl() {
    const buttons = await this.driver.findElements(
      By.css('button[aria-label="Activate Workflow"]'),
    );
    for (const button of buttons) {
      if (await button.isDisplayed()) {
        return true;
      }
    }
    return false;
  }

  async search(query) {
    await searchAnyField(this.driver, query);
  }

  async workflowIsVisible(name) {
    return linkTextVisible(this.driver, name);
  }

  async openWorkflow(name) {
    await this.open();
    const href = await this.driver.wait(async () => {
      return firstHrefContaining(this.driver, '/workflow/', name);
    }, 15000);
    await this.driver.get(href);
    await this.driver.wait(until.urlContains('/workflow/'), 15000);
  }

  async deleteWorkflow(name) {
    await this.openWorkflow(name);
    const menu = new CommandMenu(this.driver);
    await menu.deleteCurrentRecord('Delete Workflow');
  }
}

module.exports = { WorkflowsPage };
