const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { CompaniesPage } = require('../../components/companiesPage');
const { qaCompany } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-016';

describe('TC-016 Deleted company is not in search', function () {
  let driver;
  let companyName;

  before(async function () {
    driver = await getDriver();
    companyName = qaCompany({ label: 'Del' }).name;
    const companies = new CompaniesPage(driver);
    await runStep(TC, 1, 'create company', async () => {
      await companies.createCompanyWithName(companyName);
    });
    await runStep(TC, 2, 'delete company from record', async () => {
      await companies.openCompany(companyName);
      await companies.deleteOpenCompany();
    });
  });

  after(async function () {
    const companies = new CompaniesPage(driver);
    await companies.deleteCompany(companyName);
  });

  it('Companies search does not find a deleted company', async function () {
    const companies = new CompaniesPage(driver);
    await runStep(TC, 3, 'open Companies', async () => {
      await companies.open();
    });
    await runStep(TC, 4, 'search deleted company', async () => {
      await companies.search(companyName);
    });

    const visible = await companies.companyIsVisible(companyName);
    const rows = await companies.visibleRowCount();
    assert.equal(visible, false, `${TC} step 5: did not expect deleted company "${companyName}"`);
    assert.equal(rows, 0, `${TC} step 6: expected no matching company rows after delete`);
  });
});