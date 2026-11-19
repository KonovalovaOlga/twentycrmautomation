const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');

describe('TC-003 Search finds a person', function () {
  let driver;
  let personName;

  before(async function () {
    driver = await getDriver();
    personName = qaPerson({ label: 'Search' }).fullName;
    const people = new PeoplePage(driver);
    await people.createPersonWithName(personName);
  });

  after(async function () {
    const people = new PeoplePage(driver);
    await people.deletePerson(personName);
  });

  it('People search returns a person that exists', async function () {
    const people = new PeoplePage(driver);
    await people.open();
    await people.search(personName);

    const visible = await people.personIsVisible(personName);
    assert.equal(visible, true, `Expected person "${personName}" in search results`);
  });
});
