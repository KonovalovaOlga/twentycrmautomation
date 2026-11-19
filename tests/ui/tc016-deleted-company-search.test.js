const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { CompaniesPage } = require('../../components/companiesPage');
const { qaCompany } = require('../../lib/testData');

describe('TC-016 Deleted company is not in search', function () {
  let driver;
  let companyName;

  before(async function () {
    driver = await getDriver();
    companyName = qaCompany({ label: 'Del' }).name;
    const companies = new CompaniesPage(driver);
    await companies.createCompanyWithName(companyName);
    await companies.deleteCompany(companyName);
  });

  after(async function () {
    const companies = new CompaniesPage(driver);
    await companies.deleteCompany(companyName);
  });

  it('Companies search does not find a deleted company', async function () {
    const companies = new CompaniesPage(driver);
    await companies.open();
    await companies.search(companyName);

    const visible = await companies.companyIsVisible(companyName);
    const rows = await companies.visibleRowCount();
    assert.equal(visible, false, `Did not expect deleted company "${companyName}"`);
    assert.equal(rows, 0, 'Expected no matching company rows after delete');
  });
});
