const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');

describe('TC-002 Update person field', function () {
  let driver;
  let oldName;
  let newName;

  before(async function () {
    driver = await getDriver();
    oldName = qaPerson({ label: 'Old' }).fullName;
    newName = qaPerson({ label: 'New' }).fullName;
  });

  it('updated name is kept after save', async function () {
    const people = new PeoplePage(driver);
    await people.createPersonWithName(oldName);
    await people.changeName(oldName, newName);

    await people.openPerson(newName);
    const pageText = await driver.findElement({ css: 'body' }).getText();
    assert.equal(pageText.includes(newName), true, `Expected new name "${newName}"`);

    await people.open();
    await people.search(oldName);
    const oldVisible = await people.personIsVisible(oldName);
    assert.equal(oldVisible, false, `Did not expect old name "${oldName}" on the person`);
  });
});
