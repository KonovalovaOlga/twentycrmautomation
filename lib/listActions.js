// Shared steps on People / Companies / Opportunities lists:
// create a record, search the table, rename a title.
// Page objects call these so each page does not copy the same form clicks.

const { By, Key } = require('selenium-webdriver');
const { clickVisible, firstVisible } = require('./visible');
const { trackCreated, parseObjectId } = require('./createdRecords');

const TRACK_KIND = {
  person: { plural: 'people', singular: 'person' },
  company: { plural: 'companies', singular: 'company' },
  opportunity: { plural: 'opportunities', singular: 'opportunity' },
  messageCampaign: { plural: 'messageCampaigns', singular: 'messageCampaign' },
};

async function trackUiCreate(driver, name, kind) {
  const meta = TRACK_KIND[kind];
  if (!meta) {
    return;
  }
  const fromUrl = parseObjectId(await driver.getCurrentUrl(), meta.singular);
  if (fromUrl) {
    trackCreated(meta.plural, fromUrl);
    return;
  }
  try {
    const id = await driver.wait(async () => firstRowIdContaining(driver, name), 8000);
    if (id) {
      trackCreated(meta.plural, id);
    }
  } catch {
    // after() and leftover sweep still have the unique run label.
  }
}

const FORM_CREATE_BUTTON = By.css(
  '[data-testid="record-creation-form-create-button"]',
);
const CREATE_FORM_NAME_EDITOR = By.xpath(
  '//*[@data-testid="record-creation-form-create-button"]/ancestor::*[.//*[@contenteditable="true"]][1]//*[@contenteditable="true"]',
);
const RECORD_TITLE = By.css('[data-testid="top-bar-title"]');
const TITLE_NAME_INPUT = By.css(
  '[data-testid="top-bar-title"] input[placeholder="Name"], [data-testid="top-bar-title"] input[placeholder="Untitled"]',
);
// Placeholder is "John Doe" with a zero-width character, so exact "John"
// does not match. Keep the locator inside the open create form.
const CREATE_FORM_JOHN_INPUT = By.xpath(
  '//*[@data-testid="record-creation-form-create-button"]/ancestor::*[.//input[contains(@placeholder,"ohn")]][1]//input[contains(@placeholder,"ohn")]',
);
const EMAIL_INPUT = By.xpath(
  '//*[@data-testid="record-creation-form-create-button"]/ancestor::*[.//input[@placeholder="tim@twenty.com"]][1]//input[@placeholder="tim@twenty.com"]',
);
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
  const personInputs = await driver.findElements(CREATE_FORM_JOHN_INPUT);
  for (const input of personInputs) {
    if (await input.isDisplayed()) {
      await input.click();
      await input.sendKeys(name);
      return;
    }
  }

  // Opportunity/company name is a Tiptap editor inside the create form.
  // The same editor class is used by the Notes composer — never pick
  // the first page-wide contenteditable.
  const editor = await firstVisible(driver, CREATE_FORM_NAME_EDITOR, 15000);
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

async function createNamedRecord(driver, createButtonLocator, name, email, trackKind) {
  await openCreateForm(driver, createButtonLocator);
  await fillName(driver, name);
  if (email) {
    await fillEmail(driver, email);
  }
  await submitCreateForm(driver);
  if (trackKind) {
    await trackUiCreate(driver, name, trackKind);
  }
}

async function searchAnyField(driver, query, hrefPart) {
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
  await waitForSearchResult(driver, query, hrefPart);
}

async function listShowsQuery(driver, query, hrefPart) {
  const rows = await driver.findElements(TABLE_ROW);
  let visibleRows = 0;
  for (const row of rows) {
    const visibleRow = await readVisibleRow(row);
    if (!visibleRow) {
      continue;
    }
    visibleRows += 1;
    if (visibleRow.text.includes(query)) {
      return 'match';
    }
  }
  if (hrefPart && (await linkTextVisible(driver, query, hrefPart))) {
    return 'match';
  }
  if (visibleRows === 0) {
    return 'empty';
  }
  return 'other';
}

const EMPTY_SEARCH_STABLE_MS = 1500;

async function waitForSearchResult(driver, query, hrefPart) {
  let emptySince = null;
  try {
    await driver.wait(async () => {
      const state = await listShowsQuery(driver, query, hrefPart);
      if (state === 'match') {
        return true;
      }
      if (state === 'empty') {
        if (emptySince === null) {
          emptySince = Date.now();
          return false;
        }
        return Date.now() - emptySince >= EMPTY_SEARCH_STABLE_MS;
      }
      emptySince = null;
      return false;
    }, 8000);
  } catch (error) {
    if (error.name !== 'TimeoutError') {
      throw error;
    }
    if ((await listShowsQuery(driver, query, hrefPart)) === 'empty') {
      return;
    }
    throw error;
  }
}

async function linkTextVisible(driver, text, hrefPart) {
  const links = await driver.findElements(
    By.css(`a[href*="${hrefPart}"]`),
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

async function recordTitleText(driver) {
  const title = await firstVisible(driver, RECORD_TITLE, 15000);
  return (await title.getText()).replace(/\s+/g, ' ').trim();
}

async function recordTitleContains(driver, text) {
  return (await recordTitleText(driver)).includes(text);
}

async function changeRecordTitle(driver, oldName, newName) {
  await driver.actions().sendKeys(Key.ESCAPE).perform();
  await firstVisible(driver, RECORD_TITLE, 15000);
  const nameLabel = await firstVisible(
    driver,
    By.xpath(
      `//*[@data-testid="top-bar-title"]//*[normalize-space()=${JSON.stringify(oldName)}]`,
    ),
    15000,
  );
  await driver.actions().doubleClick(nameLabel).perform();
  let input;
  try {
    input = await firstVisible(driver, TITLE_NAME_INPUT, 3000);
  } catch {
    // Title input can render as a portal; still never use contenteditable
    // (that is the Notes composer).
    input = await firstVisible(
      driver,
      By.css('input[placeholder="Name"], input[placeholder="Untitled"]'),
      8000,
    );
  }
  await input.click();
  await input.sendKeys(Key.chord(Key.COMMAND, 'a'));
  await input.sendKeys(newName, Key.ENTER);
  await driver.wait(async () => {
    const title = await driver.findElement(RECORD_TITLE);
    return (await title.getText()).includes(newName);
  }, 15000);
}

// Check table rows only. Searching the whole page would also match
// sidebar text like "Created by Admin QA".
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

async function dismissCreateForm(driver) {
  await driver.actions().sendKeys(Key.ESCAPE).perform();
  await waitFormClosed(driver);
}

module.exports = {
  createNamedRecord,
  trackUiCreate,
  fillName,
  fillEmail,
  openCreateForm,
  clickCreateFormSubmit,
  submitCreateForm,
  dismissCreateForm,
  FORM_CREATE_BUTTON,
  searchAnyField,
  pageHasText,
  visibleRowCount,
  firstRowIdContaining,
  firstHrefContaining,
  linkTextVisible,
  recordTitleText,
  recordTitleContains,
  changeRecordTitle,
};