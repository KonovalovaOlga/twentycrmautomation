const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/session');
const { CompaniesPage } = require('../../components/companiesPage');

describe('TC-013 Update company field', function () {
  let driver;
  let oldName;
  let newName;

  before(async function () {
    driver = await getDriver();
    const stamp = Date.now();
    oldName = `QA Co Old ${stamp}`;
    newName = `QA Co New ${stamp}`;
  });

  it('updated company name is kept after save', async function () {
    const companies = new CompaniesPage(driver);
    await companies.createCompanyWithName(oldName);
    await companies.changeName(oldName, newName);

    await companies.openCompany(newName);
    const pageText = await driver.findElement({ css: 'body' }).getText();
    assert.equal(pageText.includes(newName), true, `Expected new name "${newName}"`);

    await companies.open();
    await companies.search(oldName);
    const oldVisible = await companies.companyIsVisible(oldName);
    assert.equal(oldVisible, false, `Did not expect old name "${oldName}"`);
  });
});
