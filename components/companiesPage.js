// Companies list and company record.

const { By, until } = require('selenium-webdriver');
const { BASE_URL } = require('../config');
const { openPage } = require('../lib/visible');
const {
  createNamedRecord,
  searchAnyField,
  pageHasText,
  visibleRowCount,
  firstRowIdContaining,
  changeRecordTitle,
} = require('../lib/listActions');
const { CommandMenu } = require('./commandMenu');

const CREATE_COMPANY_BUTTON = By.css('button[aria-label="Create Company"]');

class CompaniesPage {
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await openPage(this.driver, '/objects/companies', CREATE_COMPANY_BUTTON);
  }

  async createCompanyWithName(name) {
    await this.open();
    await createNamedRecord(this.driver, CREATE_COMPANY_BUTTON, name);
    try {
      await this.driver.wait(async () => pageHasText(this.driver, name), 8000);
    } catch (error) {
      if (error.name !== 'TimeoutError') {
        throw error;
      }
      await this.open();
    }
  }

  async search(query) {
    await searchAnyField(this.driver, query);
  }

  async companyIsVisible(name) {
    return pageHasText(this.driver, name);
  }

  // Visible table rows only (hidden DOM rows do not count).
  async visibleRowCount() {
    return visibleRowCount(this.driver);
  }

  async openCompany(name) {
    await this.open();
    await this.search(name);
    const recordId = await this.driver.wait(async () => {
      return firstRowIdContaining(this.driver, name);
    }, 15000);
    await this.driver.get(`${BASE_URL}/object/company/${recordId}`);
    await this.driver.wait(until.urlContains('/object/company/'), 15000);
    await this.driver.wait(async () => {
      const pageText = await this.driver.findElement(By.css('body')).getText();
      return pageText.includes(name);
    }, 15000);
  }

  async changeName(oldName, newName) {
    await this.openCompany(oldName);
    await changeRecordTitle(this.driver, oldName, newName);
  }

  async deleteCompany(name) {
    if (!name) {
      return;
    }
    await this.open();
    await this.search(name);
    if (!(await this.companyIsVisible(name))) {
      return;
    }
    const recordId = await firstRowIdContaining(this.driver, name);
    if (!recordId) {
      return;
    }
    await this.driver.get(`${BASE_URL}/object/company/${recordId}`);
    await this.driver.wait(until.urlContains('/object/company/'), 15000);
    const menu = new CommandMenu(this.driver);
    try {
      await menu.deleteCurrentRecord('Delete Company');
    } catch {
      await this.driver.actions().sendKeys(Key.ESCAPE).perform();
    }
  }
}

module.exports = { CompaniesPage };