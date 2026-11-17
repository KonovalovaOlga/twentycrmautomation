const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { CompaniesPage } = require('../../components/companiesPage');
const { qaMissingName } = require('../../lib/testData');

describe('TC-015 Company search not found', function () {
  let driver;
  const missingName = qaMissingName('company');

  before(async function () {
    driver = await getDriver();
  });

  it('Companies search returns no rows for a name that does not exist', async function () {
    const companies = new CompaniesPage(driver);
    await companies.open();
    await companies.search(missingName);

    const visible = await companies.companyIsVisible(missingName);
    const rows = await companies.visibleRowCount();
    assert.equal(visible, false, `Did not expect "${missingName}" in the list`);
    assert.equal(rows, 0, 'Expected no matching company rows');
  });
});
