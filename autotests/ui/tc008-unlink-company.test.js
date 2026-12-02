const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { CompaniesPage } = require('../../components/companiesPage');
const { qaPerson, qaCompany } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-008';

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
    await runStep(TC, 1, 'create company', async () => {
      await companies.createCompanyWithName(companyName);
    });

    const people = new PeoplePage(driver);
    await runStep(TC, 2, 'create person linked to company', async () => {
      await people.createPersonLinkedToCompany(personName, companyName);
    });
    await runStep(TC, 3, 'open person record', async () => {
      await people.openPerson(personName);
    });
    await people.waitForCompanyField();
    assert.equal(
      await people.companyFieldShows(companyName),
      true,
      `${TC} step 4: company "${companyName}" not on person before unlink`,
    );

    await runStep(TC, 5, 'unlink company from person', async () => {
      await people.unlinkCompany(companyName);
    });
    await driver.navigate().refresh();
    await people.waitForCompanyField();

    assert.equal(
      await people.companyFieldShows(companyName),
      false,
      `${TC} step 6: company "${companyName}" still in Company field after unlink`,
    );
  });
});