// Companies list and company record.

const { By, until } = require('selenium-webdriver');
const { clickVisible, firstVisible } = require('../lib/visible');
const { BASE_URL } = require('../config');
const { openPage } = require('../lib/visible');
const {
  createNamedRecord,
  searchAnyField,
  pageHasText,
  visibleRowCount,
  firstRowIdContaining,
  changeRecordTitle,
  recordTitleContains,
} = require('../lib/listActions');
const { companiesApi } = require('../lib/twentyApi');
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
    await createNamedRecord(this.driver, CREATE_COMPANY_BUTTON, name, undefined, 'company');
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

  async addPersonToCompanyRecord(personFullName) {
    const addControl = By.xpath(
      "//*[normalize-space()='People']/ancestor::*[contains(@class,'widget')][1]//button[@aria-label='Add relation']",
    );
    const pickerSearch = By.css(
      '[role="listbox"] input[placeholder="Search"], input[placeholder="Search"]',
    );
    const option = By.xpath(
      `//div[@role='option' or @role='listbox']//*[contains(normalize-space(),${JSON.stringify(personFullName)})]`,
    );
    await clickVisible(this.driver, addControl, 10000);
    const search = await firstVisible(this.driver, pickerSearch, 10000);
    await search.clear();
    await search.sendKeys(personFullName);
    const pick = await firstVisible(this.driver, option, 10000);
    await pick.click();
    await this.driver.wait(async () => this.peopleWidgetShowsPerson(personFullName), 15000);
  }

  async peopleWidgetShowsPerson(personFullName) {
    const widget = await firstVisible(
      this.driver,
      By.xpath(
        "//*[normalize-space()='People']/ancestor::*[contains(@class,'widget')][1]",
      ),
      10000,
    );
    const text = await widget.getText();
    return text.includes(personFullName);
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
    await companiesApi.remove(recordId);
  }

  async deleteOpenCompany() {
    const menu = new CommandMenu(this.driver);
    await menu.deleteCurrentRecord('Delete Company');
  }

  async recordTitleContains(name) {
    return recordTitleContains(this.driver, name);
  }
}

module.exports = { CompaniesPage };