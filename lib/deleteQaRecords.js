// After UI tests: find records whose names start with our QA prefixes
// and delete them in the browser. API tests delete their own records
// in after(); this file is for leftover UI data.

const { By, Key, until } = require('selenium-webdriver');
const { BASE_URL } = require('../config');
const { searchAnyField } = require('./listActions');
const { openPage } = require('./visible');
const { CommandMenu } = require('../components/commandMenu');
const { QA_PREFIX, UNTITLED_PREFIX, qaRecordPattern } = require('./testData');

const QA_RECORD_PATTERN = qaRecordPattern();

const TABLE_ROW = By.css('[data-testid^="row-id-"]');

// Opportunities first so a leftover deal does not block company delete.
const CLEANUP_JOBS = [
  {
    listPath: '/objects/opportunities',
    recordPath: '/object/opportunity/',
    createButtonLocator: By.css('button[aria-label="Create Opportunity"]'),
    deleteButtonText: 'Delete Opportunity',
    searchTerms: [QA_PREFIX.opportunity],
    hrefPart: '/object/opportunity/',
  },
  {
    listPath: '/objects/people',
    recordPath: '/object/person/',
    createButtonLocator: By.css('button[aria-label="Create Person"]'),
    deleteButtonText: 'Delete Person',
    searchTerms: [QA_PREFIX.person],
    hrefPart: '/object/person/',
  },
  {
    listPath: '/objects/companies',
    recordPath: '/object/company/',
    createButtonLocator: By.css('button[aria-label="Create Company"]'),
    deleteButtonText: 'Delete Company',
    searchTerms: [QA_PREFIX.company],
    hrefPart: '/object/company/',
  },
  {
    listPath: '/objects/messageCampaigns',
    recordPath: '/object/messageCampaign/',
    createButtonLocator: By.css('button[aria-label="Create Campaign"]'),
    deleteButtonText: 'Delete Campaign',
    searchTerms: [QA_PREFIX.campaign, UNTITLED_PREFIX],
    hrefPart: '/object/messageCampaign/',
  },
];

function hrefKeyFrom(href) {
  if (!href) {
    return null;
  }
  const withoutQuery = href.split('?')[0];
  if (withoutQuery.startsWith('http://') || withoutQuery.startsWith('https://')) {
    return withoutQuery;
  }
  return `${BASE_URL}${withoutQuery.startsWith('/') ? '' : '/'}${withoutQuery}`;
}

async function firstQaRowId(driver, skipHrefs, recordPath) {
  const rows = await driver.findElements(TABLE_ROW);
  for (const row of rows) {
    try {
      if (!(await row.isDisplayed())) {
        continue;
      }
      const text = await row.getText();
      if (!QA_RECORD_PATTERN.test(text)) {
        continue;
      }
      const testId = await row.getAttribute('data-testid');
      const recordId = testId.replace('row-id-', '');
      const hrefKey = hrefKeyFrom(`${BASE_URL}${recordPath}${recordId}`);
      if (skipHrefs.has(hrefKey)) {
        continue;
      }
      return recordId;
    } catch (error) {
      if (error.name !== 'StaleElementReferenceError') {
        throw error;
      }
    }
  }
  return null;
}

// Kanban often has no row-id. Fall back to the record link.
async function firstQaHref(driver, hrefPart, skipHrefs) {
  const links = await driver.findElements(By.css(`a[href*="${hrefPart}"]`));
  for (const link of links) {
    try {
      if (!(await link.isDisplayed())) {
        continue;
      }
      const text = await link.getText();
      if (!QA_RECORD_PATTERN.test(text)) {
        continue;
      }
      const hrefKey = hrefKeyFrom(await link.getAttribute('href'));
      if (!hrefKey || skipHrefs.has(hrefKey)) {
        continue;
      }
      return hrefKey;
    } catch (error) {
      if (error.name !== 'StaleElementReferenceError') {
        throw error;
      }
    }
  }
  return null;
}

async function searchOrContinue(driver, term, hrefPart) {
  try {
    await searchAnyField(driver, term, hrefPart);
  } catch {
    await driver.actions().sendKeys(Key.ESCAPE).perform();
  }
}

async function deleteQaRecordsForObject(driver, options) {
  const {
    listPath,
    recordPath,
    createButtonLocator,
    deleteButtonText,
    searchTerms,
    hrefPart,
  } = options;
  let deleted = 0;
  const menu = new CommandMenu(driver);

  await openPage(driver, listPath, createButtonLocator);

  for (const term of searchTerms) {
    await searchOrContinue(driver, term, hrefPart);

    const tried = new Set();
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const recordId = await firstQaRowId(driver, tried, recordPath);
      const href = recordId
        ? `${BASE_URL}${recordPath}${recordId}`
        : await firstQaHref(driver, recordPath, tried);
      const hrefKey = hrefKeyFrom(href);
      if (!hrefKey) {
        break;
      }
      tried.add(hrefKey);

      await driver.get(hrefKey);
      await driver.wait(until.urlContains(recordPath), 15000);
      await menu.waitUntilReady();
      try {
        await menu.deleteCurrentRecord(deleteButtonText);
        deleted += 1;
      } catch {
        await driver.actions().sendKeys(Key.ESCAPE).perform();
      }

      await openPage(driver, listPath, createButtonLocator);
      await searchOrContinue(driver, term, hrefPart);
    }
  }

  return deleted;
}

async function deleteAllQaRecords(driver) {
  const counts = {};
  for (const job of CLEANUP_JOBS) {
    counts[job.recordPath] = await deleteQaRecordsForObject(driver, job);
  }
  return counts;
}

module.exports = {
  deleteAllQaRecords,
};
