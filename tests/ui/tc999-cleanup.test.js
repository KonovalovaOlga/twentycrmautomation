const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/session');
const { PeoplePage } = require('../../components/peoplePage');
const { CompaniesPage } = require('../../components/companiesPage');
const { deleteAllQaRecords } = require('../../lib/cleanup');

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
    await people.search('QA Person');
    assert.equal(await people.visibleRowCount(), 0);

    const companies = new CompaniesPage(driver);
    await companies.open();
    await companies.search('QA Company');
    assert.equal(
      await companies.companyIsVisible('QA Company'),
      false,
      'Expected no QA Company rows after cleanup',
    );

    assert.ok(total >= 0, `Cleanup finished (${JSON.stringify(deleted)})`);
  });
});
