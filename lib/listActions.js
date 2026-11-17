// Shared steps on People / Companies / Opportunities lists:
// create a record, search the table, rename a title.
// Page objects call these so each page does not copy the same form clicks.

const { By, Key } = require('selenium-webdriver');
const { clickVisible, firstVisible } = require('./visible');

const FORM_CREATE_BUTTON = By.css(
  '[data-testid="record-creation-form-create-button"]',
);
const NAME_INPUT = By.css('input[placeholder*="ohn"]');
const EMAIL_INPUT = By.css('input[placeholder="tim@twenty.com"]');
const SEARCH_ANY_FIELD_INPUT = By.css('input[placeholder="Search any field"]');
const FILTER_BUTTON = By.xpath("//button[normalize-space()='Filter']");
const SEARCH_ANY_FIELD_BUTTON = By.xpath(
  "//button[normalize-space()='Search any field']",
);
const TABLE_ROW = By.css('[data-testid^="row-id-"]');

function isStale(error) {
  return error.name === 'StaleElementReferenceError';
}

// A row can sit in the DOM but be hidden or already replaced by React.
async function readVisibleRow(row) {
  try {
    if (!(await row.isDisplayed())) {
      return null;
    }
    return {
      text: await row.getText(),
      testId: await row.getAttribute('data-testid'),
    };
  } catch (error) {
    if (isStale(error)) {
      return null;
    }
    throw error;
  }
}

async function waitFormClosed(driver) {
  await driver.wait(async () => {
    const buttons = await driver.findElements(FORM_CREATE_BUTTON);
    for (const button of buttons) {
      if (await button.isDisplayed()) {
        return false;
      }
    }
    return true;
  }, 20000);
}

async function openCreateForm(driver, createButtonLocator) {
  await clickVisible(driver, createButtonLocator, 20000);
  await firstVisible(driver, FORM_CREATE_BUTTON, 20000);
}

async function fillName(driver, name) {
  const personInputs = await driver.findElements(NAME_INPUT);
  for (const input of personInputs) {
    if (await input.isDisplayed()) {
      await input.click();
      await input.sendKeys(name);
      return;
    }
  }

  const editor = await firstVisible(
    driver,
    By.css('div[contenteditable="true"]'),
    15000,
  );
  await editor.click();
  await editor.sendKeys(name);
}

async function fillEmail(driver, email) {
  const input = await firstVisible(driver, EMAIL_INPUT, 15000);
  await input.click();
  await input.sendKeys(email);
}

async function clickCreateFormSubmit(driver) {
  await clickVisible(driver, FORM_CREATE_BUTTON, 10000);
}

async function submitCreateForm(driver) {
  await clickCreateFormSubmit(driver);
  await waitFormClosed(driver);
}

async function createNamedRecord(driver, createButtonLocator, name, email) {
  await openCreateForm(driver, createButtonLocator);
  await fillName(driver, name);
  if (email) {
    await fillEmail(driver, email);
  }
  await submitCreateForm(driver);
}

async function searchAnyField(driver, query) {
  const openInputs = await driver.findElements(SEARCH_ANY_FIELD_INPUT);
  let input = null;
  for (const candidate of openInputs) {
    if (await candidate.isDisplayed()) {
      input = candidate;
      break;
    }
  }
  if (!input) {
    await clickVisible(driver, FILTER_BUTTON, 10000);
    await clickVisible(driver, SEARCH_ANY_FIELD_BUTTON, 10000);
    input = await firstVisible(driver, SEARCH_ANY_FIELD_INPUT, 10000);
  }
  await input.click();
  await input.clear();
  await input.sendKeys(query);
  await driver.wait(async () => {
    const value = await input.getAttribute('value');
    return value === query;
  }, 5000);
  await waitForSearchResult(driver, query);
}

async function waitForSearchResult(driver, query) {
  const startedAt = Date.now();
  await driver.wait(async () => {
    const rows = await driver.findElements(TABLE_ROW);
    let visibleCount = 0;
    for (const row of rows) {
      const visibleRow = await readVisibleRow(row);
      if (!visibleRow) {
        continue;
      }
      visibleCount += 1;
      if (visibleRow.text.includes(query)) {
        return true;
      }
    }
    if (await linkTextVisible(driver, query)) {
      return true;
    }
    return visibleCount === 0 && Date.now() - startedAt >= 500;
  }, 8000);
}

async function linkTextVisible(driver, text) {
  const links = await driver.findElements(
    By.css('a[href*="/object/"], a[href*="/workflow/"]'),
  );
  for (const link of links) {
    try {
      if (!(await link.isDisplayed())) {
        continue;
      }
      const linkText = await link.getText();
      if (linkText.includes(text)) {
        return true;
      }
    } catch (error) {
      if (!isStale(error)) {
        throw error;
      }
    }
  }
  return false;
}

async function firstHrefContaining(driver, hrefPart, text) {
  const links = await driver.findElements(By.css(`a[href*="${hrefPart}"]`));
  for (const link of links) {
    try {
      if (!(await link.isDisplayed())) {
        continue;
      }
      const linkText = await link.getText();
      if (linkText.includes(text)) {
        return link.getAttribute('href');
      }
    } catch (error) {
      if (!isStale(error)) {
        throw error;
      }
    }
  }
  return null;
}

async function changeRecordTitle(driver, oldName, newName) {
  await driver.actions().sendKeys(Key.ESCAPE).perform();
  const labels = await driver.findElements(
    By.xpath(`//*[normalize-space()=${JSON.stringify(oldName)}]`),
  );
  const visibleLabels = [];
  for (const label of labels) {
    try {
      if (await label.isDisplayed()) {
        visibleLabels.push(label);
      }
    } catch (error) {
      if (!isStale(error)) {
        throw error;
      }
    }
  }
  if (visibleLabels.length === 0) {
    throw new Error(`Could not find title "${oldName}" to rename`);
  }

  let input = null;
  for (const nameLabel of visibleLabels.reverse()) {
    await driver.actions().doubleClick(nameLabel).perform();
    try {
      input = await firstVisible(
        driver,
        By.css('input[placeholder="Name"], input[placeholder="Untitled"]'),
        2500,
      );
      break;
    } catch {
      await driver.actions().sendKeys(Key.ESCAPE).perform();
    }
  }
  if (!input) {
    throw new Error(`Could not open title editor for "${oldName}"`);
  }
  await input.click();
  await input.sendKeys(Key.chord(Key.COMMAND, 'a'));
  await input.sendKeys(newName, Key.ENTER);
  await driver.wait(async () => {
    const pageText = await driver.findElement(By.css('body')).getText();
    return pageText.includes(newName);
  }, 15000);
}

// Check table rows only. Searching the whole page would also match
// sidebar text like "Created by Olga QA".
async function pageHasText(driver, text) {
  const rows = await driver.findElements(TABLE_ROW);
  for (const row of rows) {
    const visibleRow = await readVisibleRow(row);
    if (visibleRow && visibleRow.text.includes(text)) {
      return true;
    }
  }
  return false;
}

// How many list rows the user can actually see.
// findElements would also count hidden/stale rows, so "search found nothing"
// would look like it still has results.
async function visibleRowCount(driver) {
  const rows = await driver.findElements(TABLE_ROW);
  let count = 0;
  for (const row of rows) {
    if (await readVisibleRow(row)) {
      count += 1;
    }
  }
  return count;
}

async function firstRowIdContaining(driver, text) {
  const rows = await driver.findElements(TABLE_ROW);
  for (const row of rows) {
    const visibleRow = await readVisibleRow(row);
    if (visibleRow && visibleRow.text.includes(text) && visibleRow.testId) {
      return visibleRow.testId.replace('row-id-', '');
    }
  }
  return null;
}

module.exports = {
  createNamedRecord,
  fillName,
  fillEmail,
  openCreateForm,
  clickCreateFormSubmit,
  submitCreateForm,
  searchAnyField,
  pageHasText,
  visibleRowCount,
  firstRowIdContaining,
  firstHrefContaining,
  linkTextVisible,
  changeRecordTitle,
};