const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { CompaniesPage } = require('../../components/companiesPage');
const { deleteAllQaRecords } = require('../../lib/deleteQaRecords');
const { QA_PREFIX } = require('../../lib/testData');

describe('Cleanup QA test data', function () {
  this.timeout(300000);

  let driver;

  before(async function () {
    driver = await getDriver();
  });

  it('deletes records created by autotests', async function () {
    const deleted = await deleteAllQaRecords(driver);
    const total = Object.values(deleted).reduce((sum, count) => sum + count, 0);

    const people = new PeoplePage(driver);
    await people.open();
    await people.search(QA_PREFIX.person);
    assert.equal(await people.visibleRowCount(), 0);

    const companies = new CompaniesPage(driver);
    await companies.open();
    await companies.search(QA_PREFIX.company);
    assert.equal(
      await companies.companyIsVisible(QA_PREFIX.company),
      false,
      `Expected no ${QA_PREFIX.company} rows after cleanup`,
    );

    assert.ok(total >= 0, `Cleanup finished (${JSON.stringify(deleted)})`);
  });
});
