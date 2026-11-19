// Opportunities list, record, and stage field.

const { By, until } = require('selenium-webdriver');
const { firstVisible, firstDisplayedWithText, openPage } = require('../lib/visible');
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
    await this.driver.get(href);
    await this.driver.wait(until.urlContains('/object/opportunity/'), 15000);
    const menu = new CommandMenu(this.driver);
    try {
      await menu.deleteCurrentRecord('Delete Opportunity');
    } catch {
      await this.driver.actions().sendKeys(Key.ESCAPE).perform();
    }
  }
}

module.exports = { OpportunitiesPage };
