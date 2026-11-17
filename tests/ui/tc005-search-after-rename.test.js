const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/session');
const { PeoplePage } = require('../../components/peoplePage');

describe('TC-005 Search after rename (new name)', function () {
  let driver;
  let oldName;
  let newName;

  before(async function () {
    driver = await getDriver();
    const stamp = Date.now();
    oldName = `QA Ren Old ${stamp}`;
    newName = `QA Ren New ${stamp}`;
    const people = new PeoplePage(driver);
    await people.createPersonWithName(oldName);
    await people.changeName(oldName, newName);
  });

  it('People search finds the person by the new name', async function () {
    const people = new PeoplePage(driver);
    await people.open();
    await people.search(newName);

    const visible = await people.personIsVisible(newName);
    assert.equal(visible, true, `Expected person "${newName}" in search results`);
  });
});
