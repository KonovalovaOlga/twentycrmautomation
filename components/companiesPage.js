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
  fillName,
  submitCreateForm,
  trackUiCreate,
} = require('../lib/listActions');
const { companiesApi } = require('../lib/twentyApi');
const { CommandMenu } = require('./commandMenu');

const CREATE_COMPANY_BUTTON = By.css('button[aria-label="Create Company"]');
const CREATE_FORM_ROOT = By.css(
  '[data-testid="record-creation-form-create-button"]',
);
const STREET_INPUT = By.css(
  '[data-testid="record-creation-form-create-button"] ~ *, form input[placeholder="456 Oak Street"], input[placeholder="456 Oak Street"]',
);
const ADDRESS_DETAILS_BUTTON = By.css('button[aria-label="Address details"]');

class CompaniesPage {
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await openPage(this.driver, '/objects/companies', CREATE_COMPANY_BUTTON);
  }

  async openCreateForm() {
    await this.open();
    await clickVisible(this.driver, CREATE_COMPANY_BUTTON, 20000);
    await firstVisible(this.driver, CREATE_FORM_ROOT, 20000);
  }

  async openAddressDetails() {
    await clickVisible(this.driver, ADDRESS_DETAILS_BUTTON, 10000);
    await firstVisible(
      this.driver,
      By.xpath(
        "//*[@data-testid='record-creation-form-create-button']/ancestor::*[.//*[normalize-space()='Country']][1]//*[normalize-space()='Country']",
      ),
      10000,
    );
  }

  async createFormCountry() {
    return this.driver.executeScript(`
      const create = document.querySelector('[data-testid="record-creation-form-create-button"]');
      if (!create) {
        return '';
      }
      let root = create;
      for (let i = 0; i < 12 && root.parentElement; i += 1) {
        root = root.parentElement;
        if ((root.innerText || '').includes('Create Company')) {
          break;
        }
      }
      const labels = [...root.querySelectorAll('label, div, span')];
      const countryLabel = labels.find((el) => (el.textContent || '').trim() === 'Country');
      const row = countryLabel?.parentElement;
      if (!row) {
        return '';
      }
      return (row.innerText || '').replace(/\\s+/g, ' ').trim();
    `);
  }

  async fillStreet(street) {
    const inputs = await this.driver.findElements(
      By.css('input[placeholder="456 Oak Street"]'),
    );
    let input = null;
    for (const candidate of inputs) {
      if (await candidate.isDisplayed()) {
        input = candidate;
        break;
      }
    }
    if (!input) {
      input = await firstVisible(this.driver, STREET_INPUT, 10000);
    }
    await input.click();
    await input.clear();
    await input.sendKeys(street);
  }

  async createCompanyWithNameAndStreet(name, street) {
    await this.openCreateForm();
    await fillName(this.driver, name);
    await this.fillStreet(street);
    await submitCreateForm(this.driver);
    await trackUiCreate(this.driver, name, 'company');
  }

  async savedAddressText() {
    const widget = await firstVisible(
      this.driver,
      By.css('[data-testid="record-fields-widget"] [id$="-address"]'),
      15000,
    );
    return (await widget.getText()).replace(/\s+/g, ' ').trim();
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