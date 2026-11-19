// Buttons and fields on the People list and person record.

const { By, Key, until } = require('selenium-webdriver');
const { BASE_URL } = require('../config');
const { firstVisible, firstDisplayedWithText, clickVisible, openPage } = require('../lib/visible');
const {
  createNamedRecord,
  openCreateForm,
  fillName,
  fillEmail,
  clickCreateFormSubmit,
  submitCreateForm,
  searchAnyField,
  pageHasText,
  visibleRowCount,
  firstRowIdContaining,
} = require('../lib/listActions');
const { CommandMenu } = require('./commandMenu');

const CREATE_PERSON_BUTTON = By.css('button[aria-label="Create Person"]');
const FIRST_NAME_INPUT = By.css('input[placeholder*="irst name"]');
const LAST_NAME_INPUT = By.css('input[placeholder*="ast name"]');
const COMPANY_FIELD_VALUE = By.css(
  '[data-testid="record-fields-widget"] [id$="-company"]',
);
const CREATE_FORM_COMPANY_SELECT = By.xpath(
  '//*[@data-testid="record-creation-form-create-button"]/ancestor::*[.//*[normalize-space()="Company"]][1]//*[normalize-space()="Company"]/following::*[normalize-space()="Select"][1]',
);
const PICKER_OPTION = By.css('[role="listbox"] [role="option"]');
const PICKER_SEARCH = By.xpath(
  '//*[@role="listbox"]/ancestor::*[.//input[@placeholder="Search"]][1]//input[@placeholder="Search"]',
);
const COMPANY_FIELD_EDIT = By.css(
  '[data-testid="record-fields-widget"] [id$="-company"] button[aria-label="Edit field"]',
);

class PeoplePage {
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await openPage(this.driver, '/objects/people', CREATE_PERSON_BUTTON);
  }

  async createPersonWithName(fullName, email) {
    await this.open();
    await createNamedRecord(
      this.driver,
      CREATE_PERSON_BUTTON,
      fullName,
      email,
    );
    try {
      await this.driver.wait(async () => pageHasText(this.driver, fullName), 8000);
    } catch (error) {
      if (error.name !== 'TimeoutError') {
        throw error;
      }
      await this.open();
    }
  }

  async startCreate() {
    await openCreateForm(this.driver, CREATE_PERSON_BUTTON);
  }

  async fillCreateForm(fullName, email) {
    await fillName(this.driver, fullName);
    if (email) {
      await fillEmail(this.driver, email);
    }
  }

  async submitCreate() {
    await submitCreateForm(this.driver);
  }

  // Click Create but do not wait for the form to close.
  // Duplicate-email error keeps the form open.
  async submitCreateAttempt() {
    await clickCreateFormSubmit(this.driver);
  }

  async search(query) {
    await searchAnyField(this.driver, query);
  }

  async personIsVisible(fullName) {
    return pageHasText(this.driver, fullName);
  }

  // Visible table rows only (hidden DOM rows do not count).
  async visibleRowCount() {
    return visibleRowCount(this.driver);
  }

  async openPerson(name) {
    await this.open();
    await this.search(name);
    const recordId = await this.driver.wait(async () => {
      return firstRowIdContaining(this.driver, name);
    }, 15000);
    await this.driver.get(`${BASE_URL}/object/person/${recordId}`);
    await this.driver.wait(until.urlContains('/object/person/'), 15000);
    await this.driver.wait(async () => {
      const pageText = await this.driver.findElement(By.css('body')).getText();
      return pageText.includes(name);
    }, 15000);
  }

  async openNameEditor(oldName) {
    const nameLabel = await firstVisible(
      this.driver,
      By.xpath(
        `//*[@data-testid="top-bar-title"]//*[normalize-space()=${JSON.stringify(oldName)}]`,
      ),
      15000,
    );
    await this.driver.actions().doubleClick(nameLabel).perform();
    await firstVisible(this.driver, FIRST_NAME_INPUT, 8000);
  }

  async replaceVisibleNameFields(newName) {
    const parts = newName.split(' ');
    const firstName = parts[0];
    const lastName = parts.slice(1).join(' ');

    const firstNameInput = await firstVisible(this.driver, FIRST_NAME_INPUT, 8000);
    await firstNameInput.click();
    await firstNameInput.sendKeys(Key.chord(Key.COMMAND, 'a'), firstName);

    const lastNameInput = await firstVisible(this.driver, LAST_NAME_INPUT, 8000);
    await lastNameInput.click();
    await lastNameInput.sendKeys(
      Key.chord(Key.COMMAND, 'a'),
      lastName,
      Key.ENTER,
    );
  }

  async changeName(oldName, newName) {
    await this.openPerson(oldName);
    await this.openNameEditor(oldName);
    await this.replaceVisibleNameFields(newName);
    await this.driver.wait(async () => {
      const labels = await this.driver.findElements(
        By.xpath(
          `//*[@data-testid="top-bar-title"]//*[normalize-space()=${JSON.stringify(newName)}]`,
        ),
      );
      for (const label of labels) {
        if (await label.isDisplayed()) {
          return true;
        }
      }
      return false;
    }, 15000);
  }

  async deletePerson(name) {
    if (!name) {
      return;
    }
    await this.open();
    await this.search(name);
    if (!(await this.personIsVisible(name))) {
      return;
    }
    const recordId = await firstRowIdContaining(this.driver, name);
    if (!recordId) {
      return;
    }
    await this.driver.get(`${BASE_URL}/object/person/${recordId}`);
    await this.driver.wait(until.urlContains('/object/person/'), 15000);
    const menu = new CommandMenu(this.driver);
    try {
      await menu.deleteCurrentRecord('Delete Person');
    } catch {
      await this.driver.actions().sendKeys(Key.ESCAPE).perform();
    }
  }

  async selectCompanyInCreateForm(companyName) {
    const select = await firstVisible(
      this.driver,
      CREATE_FORM_COMPANY_SELECT,
      10000,
    );
    await select.click();
    const search = await firstVisible(this.driver, PICKER_SEARCH, 8000);
    await search.sendKeys(companyName);
    const option = await firstDisplayedWithText(
      this.driver,
      PICKER_OPTION,
      companyName,
      8000,
    );
    await option.click();
  }

  async createPersonLinkedToCompany(fullName, companyName) {
    await this.open();
    await this.startCreate();
    await this.fillCreateForm(fullName);
    await this.selectCompanyInCreateForm(companyName);
    await this.submitCreate();
    try {
      await this.driver.wait(async () => pageHasText(this.driver, fullName), 8000);
    } catch (error) {
      if (error.name !== 'TimeoutError') {
        throw error;
      }
      await this.open();
    }
  }

  async waitForCompanyField() {
    await firstVisible(this.driver, COMPANY_FIELD_VALUE, 15000);
  }

  async companyFieldShows(companyName) {
    const field = await firstVisible(this.driver, COMPANY_FIELD_VALUE, 15000);
    const text = await field.getText();
    return text.includes(companyName);
  }

  async unlinkCompany(companyName) {
    const field = await firstVisible(this.driver, COMPANY_FIELD_VALUE, 10000);
    const chip = await field.findElement(
      By.xpath(`.//*[contains(normalize-space(), ${JSON.stringify(companyName)})]`),
    );
    await this.driver.actions().move({ origin: chip }).perform();
    await clickVisible(this.driver, COMPANY_FIELD_EDIT, 8000);
    const noCompany = await firstDisplayedWithText(
      this.driver,
      PICKER_OPTION,
      'No Company',
      8000,
    );
    await noCompany.click();
    await this.driver.wait(async () => {
      return !(await this.companyFieldShows(companyName));
    }, 15000);
  }
}

module.exports = { PeoplePage };