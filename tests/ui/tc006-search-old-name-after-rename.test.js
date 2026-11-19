const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');

describe('TC-006 Search after rename (old name)', function () {
  let driver;
  let oldName;
  let newName;

  before(async function () {
    driver = await getDriver();
    oldName = qaPerson({ label: 'From' }).fullName;
    newName = qaPerson({ label: 'To' }).fullName;
    const people = new PeoplePage(driver);
    await people.createPersonWithName(oldName);
    await people.changeName(oldName, newName);
  });

  after(async function () {
    const people = new PeoplePage(driver);
    await people.deletePerson(newName);
    await people.deletePerson(oldName);
  });

  it('People search does not find the person by the old name', async function () {
    const people = new PeoplePage(driver);
    await people.open();
    await people.search(oldName);

    const visible = await people.personIsVisible(oldName);
    const rows = await people.visibleRowCount();
    assert.equal(visible, false, `Did not expect old name "${oldName}" in the list`);
    assert.equal(rows, 0, 'Expected no matching person rows for the old name');
  });
});
