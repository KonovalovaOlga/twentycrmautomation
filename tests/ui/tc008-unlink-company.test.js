const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { CompaniesPage } = require('../../components/companiesPage');
const { qaPerson, qaCompany } = require('../../lib/testData');

describe('TC-008 Unlink company from person', function () {
  let driver;
  let personName;
  let companyName;

  before(async function () {
    driver = await getDriver();
    personName = qaPerson({ label: 'Link' }).fullName;
    companyName = qaCompany({ label: 'Link' }).name;
  });

  after(async function () {
    const people = new PeoplePage(driver);
    await people.deletePerson(personName);
    const companies = new CompaniesPage(driver);
    await companies.deleteCompany(companyName);
  });

  it('company is not shown on the person after unlink and reload', async function () {
    const companies = new CompaniesPage(driver);
    await companies.createCompanyWithName(companyName);

    const people = new PeoplePage(driver);
    await people.createPersonLinkedToCompany(personName, companyName);
    await people.openPerson(personName);
    await people.waitForCompanyField();
    assert.equal(
      await people.companyFieldShows(companyName),
      true,
      `Expected company "${companyName}" on the person before unlink`,
    );

    await people.unlinkCompany(companyName);
    await driver.navigate().refresh();
    await people.waitForCompanyField();

    assert.equal(
      await people.companyFieldShows(companyName),
      false,
      `Did not expect company "${companyName}" in the Company field after unlink`,
    );
  });
});
