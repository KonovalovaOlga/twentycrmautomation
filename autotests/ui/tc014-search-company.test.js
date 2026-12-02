const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { CompaniesPage } = require('../../components/companiesPage');
const { qaCompany } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-014';

describe('TC-014 Search finds a company', function () {
  let driver;
  let companyName;

  before(async function () {
    driver = await getDriver();
    companyName = qaCompany({ label: 'Search' }).name;
    const companies = new CompaniesPage(driver);
    await runStep(TC, 1, 'create company for search', async () => {
      await companies.createCompanyWithName(companyName);
    });
  });

  after(async function () {
    const companies = new CompaniesPage(driver);
    await companies.deleteCompany(companyName);
  });

  it('Companies search returns a company that exists', async function () {
    const companies = new CompaniesPage(driver);
    await runStep(TC, 2, 'open Companies', async () => {
      await companies.open();
    });
    await runStep(TC, 3, 'search Companies list', async () => {
      await companies.search(companyName);
    });

    const visible = await companies.companyIsVisible(companyName);
    assert.equal(
      visible,
      true,
      `${TC} step 4: company "${companyName}" not in search results`,
    );
  });
});