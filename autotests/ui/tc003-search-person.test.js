const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-003';

describe('TC-003 Search finds a person', function () {
  let driver;
  let personName;

  before(async function () {
    driver = await getDriver();
    personName = qaPerson({ label: 'Search' }).fullName;
    const people = new PeoplePage(driver);
    await runStep(TC, 1, 'create person for search', async () => {
      await people.createPersonWithName(personName);
    });
  });

  after(async function () {
    const people = new PeoplePage(driver);
    await people.deletePerson(personName);
  });

  it('People search returns a person that exists', async function () {
    const people = new PeoplePage(driver);
    await runStep(TC, 2, 'open People', async () => {
      await people.open();
    });
    await runStep(TC, 3, 'search People list', async () => {
      await people.search(personName);
    });

    const visible = await people.personIsVisible(personName);
    assert.equal(visible, true, `${TC} step 4: person "${personName}" not in search results`);
  });
});