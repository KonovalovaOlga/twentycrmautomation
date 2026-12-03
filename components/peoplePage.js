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
  dismissCreateForm,
  FORM_CREATE_BUTTON,
  recordTitleContains,
} = require('../lib/listActions');
const { peopleApi } = require('../lib/twentyApi');
const { CommandMenu } = require('./commandMenu');

const CREATE_PERSON_BUTTON = By.css('button[aria-label="Create Person"]');
const FIRST_NAME_INPUT = By.css('input[placeholder*="irst name"]');
const LAST_NAME_INPUT = By.css('input[placeholder*="ast name"]');
const COMPANY_FIELD_VALUE = By.css(
  '[data-testid="record-fields-widget"] [id$="-company"]',
);
const EMAILS_FIELD = By.css(
  '[data-testid="record-fields-widget"] [id$="-emails"]',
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
const ROW_CHECKBOX_CELL = By.css('.record-table-column-checkbox');
const PERSON_RECORD_TASKS_LINK = By.xpath(
  "//a[@role='link' and normalize-space()='Tasks']",
);
const PERSON_TASKS_CREATE_BUTTON = By.css('button[aria-label="Create task"]');
const PERSON_TASK_TITLE_INPUT = By.css('input[placeholder="Title"]');
const MERGE_SETTINGS_TAB = By.xpath(
  "//button[@role='tab' and normalize-space()='Settings']",
);
const MERGE_CONFIRM_BUTTON = By.xpath(
  "//button[contains(normalize-space(),'Merge') and not(contains(.,'preview')) and not(contains(.,'People')) and not(ancestor::*[@aria-hidden='true'])]",
);

class PeoplePage {
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await openPage(this.driver, '/objects/people', CREATE_PERSON_BUTTON);
  }

  async clearListFilters() {
    await this.open();
    const resetButtons = await this.driver.findElements(
      By.xpath("//button[normalize-space()='Reset']"),
    );
    for (const button of resetButtons) {
      if (await button.isDisplayed()) {
        await button.click();
        break;
      }
    }
  }

  async createPersonWithName(fullName, email) {
    await this.open();
    await dismissCreateForm(this.driver).catch(() => {});
    await createNamedRecord(
      this.driver,
      CREATE_PERSON_BUTTON,
      fullName,
      email,
      'person',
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

  async openCreatePersonFromCommandMenu() {
    await this.open();
    const menu = new CommandMenu(this.driver);
    await menu.chooseAction('Create Person', 'Create Person');
    await firstVisible(this.driver, FORM_CREATE_BUTTON, 10000);
  }

  async closeCreateForm() {
    await dismissCreateForm(this.driver);
    await firstVisible(this.driver, CREATE_PERSON_BUTTON, 15000);
  }

  async searchResultRowsOnlyMatch(query) {
    const count = await visibleRowCount(this.driver);
    if (count === 0) {
      return true;
    }
    const rows = await this.driver.findElements(By.css('[data-testid^="row-id-"]'));
    for (const row of rows) {
      if (!(await row.isDisplayed())) {
        continue;
      }
      const text = await row.getText();
      if (!text.includes(query)) {
        return false;
      }
    }
    return true;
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
    await peopleApi.remove(recordId);
  }

  async deleteOpenPerson() {
    const menu = new CommandMenu(this.driver);
    await menu.deleteCurrentRecord('Delete Person');
  }

  async recordTitleContains(name) {
    return recordTitleContains(this.driver, name);
  }

  async emailsFieldShows(email) {
    const field = await firstVisible(this.driver, EMAILS_FIELD, 15000);
    const text = (await field.getText()).replace(/\s+/g, ' ').trim();
    return text.includes(email);
  }

  async createPersonIsVisible() {
    try {
      await firstVisible(this.driver, CREATE_PERSON_BUTTON, 5000);
      return true;
    } catch {
      return false;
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

  async findVisibleRowContaining(text) {
    const rows = await this.driver.findElements(By.css('[data-testid^="row-id-"]'));
    for (const row of rows) {
      if (!(await row.isDisplayed())) {
        continue;
      }
      if ((await row.getText()).includes(text)) {
        return row;
      }
    }
    return null;
  }

  async holdShiftKey(down) {
    await this.driver.sendDevToolsCommand('Input.dispatchKeyEvent', {
      type: down ? 'keyDown' : 'keyUp',
      key: 'Shift',
      code: 'ShiftLeft',
      windowsVirtualKeyCode: 16,
      nativeVirtualKeyCode: 16,
      modifiers: down ? 8 : 0,
    });
  }

  async blurPeopleListSearch() {
    await this.driver.actions().sendKeys(Key.ESCAPE).perform();
    await clickVisible(this.driver, CREATE_PERSON_BUTTON, 10000);
    await this.driver.actions().sendKeys(Key.ESCAPE).perform();
  }

  async selectPeopleForMerge(primaryFullName, secondaryFullName, { searchText } = {}) {
    await this.open();
    if (searchText) {
      await this.search(searchText);
    }
    await this.blurPeopleListSearch();
    const primaryRow = await this.driver.wait(
      async () => this.findVisibleRowContaining(primaryFullName),
      15000,
    );
    const secondaryRow = await this.driver.wait(
      async () => this.findVisibleRowContaining(secondaryFullName),
      15000,
    );
    if (!primaryRow || !secondaryRow) {
      throw new Error('Could not find both people rows for merge selection');
    }
    await primaryRow.findElement(ROW_CHECKBOX_CELL).click();
    await this.holdShiftKey(true);
    try {
      await secondaryRow.findElement(ROW_CHECKBOX_CELL).click();
    } finally {
      await this.holdShiftKey(false);
    }
    await this.driver.wait(async () => {
      const body = await this.driver.findElement(By.css('body')).getText();
      return /\b2 selected\b/i.test(body);
    }, 15000);
  }

  async openMergeRecordsFromCommandMenu() {
    const menu = new CommandMenu(this.driver);
    await menu.chooseAction('Merge', 'Merge People', { keepSelection: true });
  }

  async openCommandMenuForMerge() {
    const menu = new CommandMenu(this.driver);
    if (await menu.hasVisibleAction('Merge People', 10000)) {
      return;
    }
    if (!(await menu.isOpen())) {
      await menu.open({ keepSelection: true });
    }
    if (!(await menu.hasVisibleAction('Merge People', 5000))) {
      throw new Error('Merge People not in Command Menu');
    }
  }

  async commandMenuShowsMergePeople() {
    const menu = new CommandMenu(this.driver);
    return menu.hasVisibleAction('Merge People');
  }

  async clickMergePeopleCommand() {
    const menu = new CommandMenu(this.driver);
    await menu.clickAction('Merge People');
  }

  async mergePanelIsOpen() {
    try {
      await firstVisible(this.driver, MERGE_SETTINGS_TAB, 5000);
      return true;
    } catch {
      return false;
    }
  }

  async waitForMergePanel() {
    await firstVisible(this.driver, MERGE_SETTINGS_TAB, 20000);
  }

  async mergePanelText() {
    return this.driver.executeScript(`
      const tabs = [...document.querySelectorAll('button[role="tab"]')];
      const settings = tabs.find((el) => el.textContent.trim() === 'Settings');
      if (!settings) {
        return '';
      }
      let best = '';
      let node = settings;
      while (node) {
        const text = node.innerText || '';
        if (text.includes('Merge preview') && text.includes('Settings')) {
          best = text;
        }
        node = node.parentElement;
      }
      return best;
    `);
  }

  async mergeTabShowsPerson(tabLabel, personFullName) {
    await clickVisible(
      this.driver,
      By.xpath(
        `//button[@role='tab' and normalize-space()=${JSON.stringify(tabLabel)}]`,
      ),
      10000,
    );
    const text = await this.mergePanelText();
    const lines = text.split('\n').map((line) => line.trim());
    const secondTab = lines.lastIndexOf('Second');
    const afterTabs = secondTab >= 0 ? lines.slice(secondTab + 1).join('\n') : text;
    return afterTabs.includes(personFullName);
  }

  async confirmMergeKeepingPrimary(primaryFullName) {
    const primaryIsFirst = await this.mergeTabShowsPerson('First', primaryFullName);
    if (!primaryIsFirst) {
      const primaryIsSecond = await this.mergeTabShowsPerson(
        'Second',
        primaryFullName,
      );
      if (!primaryIsSecond) {
        throw new Error(`Merge panel does not list ${primaryFullName}`);
      }
      await clickVisible(this.driver, MERGE_SETTINGS_TAB, 10000);
      const secondPriorityLocator = By.css(
        'button[data-dropdown-item], [role="listbox"] [role="option"]',
      );
      let secondPriority;
      try {
        secondPriority = await firstDisplayedWithText(
          this.driver,
          secondPriorityLocator,
          'Second record holds',
          3000,
        );
      } catch {
        await clickVisible(
          this.driver,
          By.xpath("//*[@role='button' and contains(normalize-space(),'record holds')]"),
          10000,
        );
        secondPriority = await firstDisplayedWithText(
          this.driver,
          secondPriorityLocator,
          'Second record holds',
          10000,
        );
      }
      await secondPriority.click();
    }
    await clickVisible(this.driver, MERGE_CONFIRM_BUTTON, 15000);
    await this.driver.wait(async () => {
      const body = await this.driver.findElement(By.css('body')).getText();
      return /Successfully merged/i.test(body);
    }, 30000);
    await this.driver.actions().sendKeys(Key.ESCAPE).perform();
  }

  async mergePeopleKeepingPrimary(primaryFullName, secondaryFullName, searchText) {
    await this.selectPeopleForMerge(primaryFullName, secondaryFullName, {
      searchText,
    });
    await this.openMergeRecordsFromCommandMenu();
    await this.confirmMergeKeepingPrimary(primaryFullName);
  }

  async openPersonRecordTasksSection() {
    await firstVisible(this.driver, PERSON_RECORD_TASKS_LINK, 15000);
    await clickVisible(this.driver, PERSON_RECORD_TASKS_LINK, 10000);
    await firstVisible(this.driver, PERSON_TASKS_CREATE_BUTTON, 15000);
  }

  async createTaskInPersonTasksSection(taskTitle) {
    await this.openPersonRecordTasksSection();
    await clickVisible(this.driver, PERSON_TASKS_CREATE_BUTTON, 10000);
    const titleInput = await firstVisible(this.driver, PERSON_TASK_TITLE_INPUT, 10000);
    await titleInput.click();
    await titleInput.sendKeys(taskTitle, Key.ENTER);
    await this.driver.wait(async () => {
      const body = await this.driver.findElement(By.css('body')).getText();
      return body.includes(taskTitle);
    }, 15000);
    await this.driver.actions().sendKeys(Key.ESCAPE).perform();
  }

  async personTasksSectionShowsTaskForPerson(taskTitle, personFullName) {
    const url = await this.driver.getCurrentUrl();
    if (!url.includes('/object/person/')) {
      await this.openPerson(personFullName);
    }
    await this.openPersonRecordTasksSection();
    const body = await this.driver.findElement(By.css('body')).getText();
    return body.includes(taskTitle) && body.includes(personFullName);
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