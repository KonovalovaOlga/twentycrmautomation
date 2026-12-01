const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { CompaniesPage } = require('../../components/companiesPage');
const { qaCompany } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-013';

describe('TC-013 Update company field', function () {
  let driver;
  let oldName;
  let newName;

  before(async function () {
    driver = await getDriver();
    oldName = qaCompany({ label: 'Old' }).name;
    newName = qaCompany({ label: 'New' }).name;
  });

  after(async function () {
    const companies = new CompaniesPage(driver);
    await companies.deleteCompany(newName);
    await companies.deleteCompany(oldName);
  });

  it('updated company name is kept after save', async function () {
    const companies = new CompaniesPage(driver);
    await runStep(TC, 1, 'create company', async () => {
      await companies.createCompanyWithName(oldName);
    });
    await runStep(TC, 2, 'rename company', async () => {
      await companies.changeName(oldName, newName);
    });
    await runStep(TC, 3, 'open company record', async () => {
      await companies.openCompany(newName);
    });

    const pageText = await driver.findElement({ css: 'body' }).getText();
    assert.equal(pageText.includes(newName), true, `${TC} step 4: new name "${newName}" not on record`);
  });
});