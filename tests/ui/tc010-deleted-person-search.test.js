const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');

describe('TC-010 Deleted person is not in search', function () {
  let driver;
  let personName;

  before(async function () {
    driver = await getDriver();
    personName = qaPerson({ label: 'Del' }).fullName;
    const people = new PeoplePage(driver);
    await people.createPersonWithName(personName);
    await people.deletePerson(personName);
  });

  after(async function () {
    const people = new PeoplePage(driver);
    await people.deletePerson(personName);
  });

  it('People search does not find a deleted person', async function () {
    const people = new PeoplePage(driver);
    await people.open();
    await people.search(personName);

    const visible = await people.personIsVisible(personName);
    const rows = await people.visibleRowCount();
    assert.equal(visible, false, `Did not expect deleted person "${personName}"`);
    assert.equal(rows, 0, 'Expected no matching person rows after delete');
  });
});
