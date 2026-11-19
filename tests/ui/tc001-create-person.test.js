const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');

describe('TC-001 Create person', function () {
  let driver;
  let personName;

  before(async function () {
    driver = await getDriver();
    personName = qaPerson().fullName;
  });

  after(async function () {
    const people = new PeoplePage(driver);
    await people.deletePerson(personName);
  });

  it('new person is shown in the People list after save', async function () {
    const people = new PeoplePage(driver);
    await people.createPersonWithName(personName);
    await people.search(personName);

    const visible = await people.personIsVisible(personName);
    assert.equal(visible, true, `Expected person "${personName}" in the People list`);
  });
});
