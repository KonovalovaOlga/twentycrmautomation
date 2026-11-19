const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');

describe('TC-005 Search after rename (new name)', function () {
  let driver;
  let oldName;
  let newName;

  before(async function () {
    driver = await getDriver();
    oldName = qaPerson({ label: 'SearchOld' }).fullName;
    newName = qaPerson({ label: 'SearchNew' }).fullName;
    const people = new PeoplePage(driver);
    await people.createPersonWithName(oldName);
    await people.changeName(oldName, newName);
  });

  after(async function () {
    const people = new PeoplePage(driver);
    await people.deletePerson(newName);
    await people.deletePerson(oldName);
  });

  it('People search finds the person by the new name', async function () {
    const people = new PeoplePage(driver);
    await people.open();
    await people.search(newName);

    const visible = await people.personIsVisible(newName);
    assert.equal(visible, true, `Expected person "${newName}" in search results`);
  });
});
