const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { CompaniesPage } = require('../../components/companiesPage');
const { qaPerson, qaCompany } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-026';

describe('TC-026 Person company after move', function () {
  let driver;
  let fromName;
  let toName;
  let personName;

  before(async function () {
    driver = await getDriver();
    fromName = qaCompany({ label: 'MoveFrom' }).name;
    toName = qaCompany({ label: 'MoveTo' }).name;
    personName = qaPerson({ label: 'Move' }).fullName;
  });

  after(async function () {
    const people = new PeoplePage(driver);
    await people.deletePerson(personName);
    const companies = new CompaniesPage(driver);
    await companies.deleteCompany(fromName);
    await companies.deleteCompany(toName);
  });

  it('person Company field shows MoveTo after link from company record', async function () {
    const companies = new CompaniesPage(driver);
    const people = new PeoplePage(driver);
    await runStep(TC, 1, 'create MoveFrom', async () => {
      await companies.createCompanyWithName(fromName);
      await companies.search(fromName);
    });
    assert.equal(
      await companies.companyIsVisible(fromName),
      true,
      `${TC} step 1: MoveFrom not on Companies`,
    );
    await runStep(TC, 2, 'create MoveTo', async () => {
      await companies.createCompanyWithName(toName);
      await companies.search(toName);
    });
    assert.equal(
      await companies.companyIsVisible(toName),
      true,
      `${TC} step 2: MoveTo not on Companies`,
    );
    await runStep(TC, 3, 'create person on MoveFrom', async () => {
      await people.createPersonLinkedToCompany(personName, fromName);
      await people.openPerson(personName);
      await people.waitForCompanyField();
    });
    assert.equal(
      await people.companyFieldShows(fromName),
      true,
      `${TC} step 3: Company field does not show MoveFrom`,
    );
    await runStep(TC, 4, 'open MoveTo', async () => {
      await companies.openCompany(toName);
    });
    await runStep(TC, 5, 'add person on MoveTo record', async () => {
      await companies.addPersonToCompanyRecord(personName);
    });
    assert.equal(
      await companies.peopleWidgetShowsPerson(personName),
      true,
      `${TC} step 5: person not on MoveTo related people`,
    );
    await companies.openCompany(fromName);
    assert.equal(
      await companies.peopleWidgetShowsPerson(personName),
      false,
      `${TC} step 5: person still listed under MoveFrom`,
    );
    await runStep(TC, 6, 'open person', async () => {
      await people.openPerson(personName);
    });
    await people.waitForCompanyField();
    assert.equal(
      await people.companyFieldShows(toName),
      true,
      `${TC} step 6: Company field does not show MoveTo`,
    );
    assert.equal(
      await people.companyFieldShows(fromName),
      false,
      `${TC} step 6: Company field still shows MoveFrom`,
    );
  });
});