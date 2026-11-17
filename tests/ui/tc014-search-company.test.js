const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/session');
const { CompaniesPage } = require('../../components/companiesPage');

describe('TC-014 Search finds a company', function () {
  let driver;
  let companyName;

  before(async function () {
    driver = await getDriver();
    companyName = `QA CompanySearch ${Date.now()}`;
    const companies = new CompaniesPage(driver);
    await companies.createCompanyWithName(companyName);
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
