const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { CompaniesPage } = require('../../components/companiesPage');
const { qaCompany } = require('../../lib/testData');

describe('TC-012 Create company', function () {
  let driver;
  let companyName;

  before(async function () {
    driver = await getDriver();
    companyName = qaCompany().name;
  });

  after(async function () {
    const companies = new CompaniesPage(driver);
    await companies.deleteCompany(companyName);
  });

  it('new company is shown in the Companies list after save', async function () {
    const companies = new CompaniesPage(driver);
    await companies.createCompanyWithName(companyName);
    await companies.search(companyName);

    const visible = await companies.companyIsVisible(companyName);
    assert.equal(
      visible,
      true,
      `Expected company "${companyName}" in the Companies list`,
    );
  });
});
