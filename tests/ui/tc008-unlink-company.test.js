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

  it('company is not shown on the person after unlink and reload', async function () {
    const companies = new CompaniesPage(driver);
    await companies.createCompanyWithName(companyName);

    const people = new PeoplePage(driver);
    await people.createPersonLinkedToCompany(personName, companyName);
    await people.openPerson(personName);
    assert.equal(
      await people.personShowsCompany(companyName),
      true,
      `Expected company "${companyName}" on the person before unlink`,
    );

    await people.unlinkCompany(companyName);
    await driver.navigate().refresh();
    await people.openPerson(personName);
    assert.equal(
      await people.personShowsCompany(companyName),
      false,
      `Did not expect company "${companyName}" after unlink`,
    );
  });
});
