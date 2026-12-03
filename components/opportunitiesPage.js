// Opportunities list, record, and stage field.

const { By, until } = require('selenium-webdriver');
const { firstVisible, firstDisplayedWithText, openPage } = require('../lib/visible');
const {
  createNamedRecord,
  openCreateForm,
  fillName,
  submitCreateForm,
  searchAnyField,
  firstHrefContaining,
  linkTextVisible,
  changeRecordTitle,
  trackUiCreate,
  recordTitleContains,
} = require('../lib/listActions');
const { opportunitiesApi } = require('../lib/twentyApi');
const { parseObjectId } = require('../lib/createdRecords');

const CREATE_OPPORTUNITY_BUTTON = By.css(
  'button[aria-label="Create Opportunity"]',
);
const STAGE_LABEL = By.xpath(
  "//*[@data-testid='record-fields-widget']//span[normalize-space()='Stage']",
);
const STAGE_FIELD = By.css(
  '[data-testid="record-fields-widget"] [id$="-stage"]',
);
const STAGE_VALUE_TAG = By.css(
  '[data-testid="record-fields-widget"] [id$="-stage"] [data-variant="soft"]',
);
const STAGE_DROPDOWN_ITEM = By.css(
  'button[data-dropdown-item], [role="listbox"] [role="option"]',
);
const AMOUNT_FIELD = By.css(
  '[data-testid="record-fields-widget"] [id$="-amount"]',
);
const AMOUNT_INPUT = By.css(
  'input[placeholder="Currency"], input[placeholder="2000"], input[type="number"], input[inputmode="decimal"]',
);
const CREATE_FORM_AMOUNT_INPUT = By.xpath(
  '//*[@data-testid="record-creation-form-create-button"]/ancestor::*[.//input[@placeholder="2000"]][1]//input[@placeholder="2000"]',
);
const CREATE_FORM_CURRENCY = By.xpath(
  '//*[@data-testid="record-creation-form-create-button"]/ancestor::*[.//*[normalize-space()="Amount"]][1]//*[normalize-space()="Amount"]/following::*[contains(normalize-space(),"USD")][1]',
);

class OpportunitiesPage {
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await openPage(this.driver, '/objects/opportunities', CREATE_OPPORTUNITY_BUTTON);
  }

  async createOpportunityWithNameAndAmount(name, amount) {
    await this.open();
    await openCreateForm(this.driver, CREATE_OPPORTUNITY_BUTTON);
    await fillName(this.driver, name);
    const amountField = await firstVisible(this.driver, CREATE_FORM_AMOUNT_INPUT, 10000);
    await amountField.click();
    await amountField.clear();
    await amountField.sendKeys(String(amount));
    await this.driver.wait(async () => {
      const value = await amountField.getAttribute('value');
      return value && value.replace(/[^\d]/g, '') === String(amount);
    }, 5000);
    this._createFormAmountValue = await amountField.getAttribute('value');
    const currency = await firstVisible(this.driver, CREATE_FORM_CURRENCY, 5000);
    this._createFormCurrencyText = (await currency.getText()).replace(/\s+/g, ' ').trim();
    await submitCreateForm(this.driver);
    await trackUiCreate(this.driver, name, 'opportunity');
    await this.waitForRecordShowing(name);
  }

  lastCreateFormAmount() {
    return this._createFormAmountValue || '';
  }

  lastCreateFormCurrency() {
    return this._createFormCurrencyText || '';
  }

  async recordTitleContains(name) {
    try {
      if (await recordTitleContains(this.driver, name)) {
        return true;
      }
    } catch {
      // Kanban record panel does not always use top-bar-title.
    }
    return this.recordPanelShowsName(name);
  }

  async recordPanelShowsName(name) {
    return this.driver.executeScript(
      `
      const name = arguments[0];
      const nodes = [...document.querySelectorAll('a, h1, h2, span, button')];
      return nodes.some((node) => {
        if (!node.offsetParent) {
          return false;
        }
        return (node.textContent || '').replace(/\\s+/g, ' ').trim().includes(name);
      });
      `,
      name,
    );
  }

  async waitForRecordShowing(name) {
    try {
      await firstVisible(this.driver, AMOUNT_FIELD, 8000);
    } catch {
      // Amount field may still be painting; name in the panel is enough.
    }
    await this.driver.wait(async () => this.recordTitleContains(name), 15000);
  }

  async createOpportunityWithName(name) {
    await this.open();
    await createNamedRecord(this.driver, CREATE_OPPORTUNITY_BUTTON, name, undefined, 'opportunity');
    try {
      await this.driver.wait(
        async () => linkTextVisible(this.driver, name, '/object/opportunity/'),
        8000,
      );
    } catch (error) {
      if (error.name !== 'TimeoutError') {
        throw error;
      }
      await this.open();
    }
  }

  async search(query) {
    await searchAnyField(this.driver, query, '/object/opportunity/');
  }

  async opportunityIsVisible(name) {
    return linkTextVisible(this.driver, name, '/object/opportunity/');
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
    if (!(await this.stageIs(fromStage))) {
      throw new Error(`Expected stage "${fromStage}" before changing it`);
    }

    const label = await firstVisible(this.driver, STAGE_LABEL, 10000);
    await this.driver.executeScript(
      'arguments[0].scrollIntoView({block: "center"});',
      label,
    );
    await this.driver.actions().move({ origin: label }).click().perform();

    const overlay = await this.driver.wait(async () => {
      const tags = await this.driver.findElements(STAGE_VALUE_TAG);
      if (tags.length === 0) {
        return false;
      }
      const last = tags[tags.length - 1];
      try {
        return (await last.isDisplayed()) ? last : false;
      } catch (error) {
        if (error.name !== 'StaleElementReferenceError') {
          throw error;
        }
        return false;
      }
    }, 8000);
    await overlay.click();

    const option = await firstDisplayedWithText(
      this.driver,
      STAGE_DROPDOWN_ITEM,
      toStage,
      8000,
      { exact: true },
    );
    await option.click();
    await this.driver.wait(async () => this.stageIs(toStage), 15000);
  }

  async stageIs(stageName) {
    const field = await firstVisible(this.driver, STAGE_FIELD, 10000);
    const text = (await field.getText()).replace(/\s+/g, ' ').trim();
    return text === stageName || text.split(' ')[0] === stageName;
  }

  async amountFieldShows(value) {
    const field = await firstVisible(this.driver, AMOUNT_FIELD, 10000);
    const text = (await field.getText()).replace(/\s+/g, ' ').trim();
    return text.includes(String(value));
  }

  async amountEditorShows(value) {
    const input = await firstVisible(this.driver, AMOUNT_INPUT, 10000);
    const raw = await input.getAttribute('value');
    const digits = (raw || '').replace(/[^\d]/g, '');
    return digits === String(value);
  }

  async openAmountEditor() {
    const field = await firstVisible(this.driver, AMOUNT_FIELD, 10000);
    await this.driver.executeScript(
      'arguments[0].scrollIntoView({block: "center"});',
      field,
    );
    await field.click();
    const overlay = await this.driver.wait(async () => {
      const children = await field.findElements(By.css('div'));
      if (children.length === 0) {
        return false;
      }
      const last = children[children.length - 1];
      try {
        return (await last.isDisplayed()) ? last : false;
      } catch (error) {
        if (error.name !== 'StaleElementReferenceError') {
          throw error;
        }
        return false;
      }
    }, 8000);
    await this.driver.actions().move({ origin: overlay }).click().perform();
    return firstVisible(this.driver, AMOUNT_INPUT, 10000);
  }

  async closeAmountEditorViaTitle() {
    const title = await firstVisible(this.driver, By.css('[data-testid="top-bar-title"]'), 10000);
    await title.click();
    await this.driver.wait(async () => {
      const inputs = await this.driver.findElements(AMOUNT_INPUT);
      for (const input of inputs) {
        try {
          if (await input.isDisplayed()) {
            return false;
          }
        } catch (error) {
          if (error.name !== 'StaleElementReferenceError') {
            throw error;
          }
        }
      }
      return true;
    }, 10000);
  }

  async deleteOpportunity(name) {
    if (!name) {
      return;
    }
    await this.open();
    await this.search(name);
    if (!(await this.opportunityIsVisible(name))) {
      return;
    }
    const href = await firstHrefContaining(this.driver, '/object/opportunity/', name);
    if (!href) {
      return;
    }
    const recordId = parseObjectId(href, 'opportunity');
    if (!recordId) {
      return;
    }
    await opportunitiesApi.remove(recordId);
  }
}

module.exports = { OpportunitiesPage };
