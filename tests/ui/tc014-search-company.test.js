const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { CompaniesPage } = require('../../components/companiesPage');
const { qaCompany } = require('../../lib/testData');

describe('TC-014 Search finds a company', function () {
  let driver;
  let companyName;

  before(async function () {
    driver = await getDriver();
    companyName = qaCompany({ label: 'Search' }).name;
    const companies = new CompaniesPage(driver);
    await companies.createCompanyWithName(companyName);
  });

  after(async function () {
    const companies = new CompaniesPage(driver);
    await companies.deleteCompany(companyName);
  });

  it('Companies search returns a company that exists', async function () {
    const companies = new CompaniesPage(driver);
    await companies.open();
    await companies.search(companyName);

    const visible = await companies.companyIsVisible(companyName);
    assert.equal(
      visible,
      true,
      `Expected company "${companyName}" in search results`,
    );
  });
});
