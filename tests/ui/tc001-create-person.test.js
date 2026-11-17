const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/session');
const { PeoplePage } = require('../../components/peoplePage');

describe('TC-001 Create person', function () {
  let driver;
  let personName;

  before(async function () {
    driver = await getDriver();
    personName = `QA Person ${Date.now()}`;
  });

  it('new person appears in the People list after save', async function () {
    const people = new PeoplePage(driver);
    await people.createPersonWithName(personName);

    const visible = await people.personIsVisible(personName);
    assert.equal(visible, true, `Expected person "${personName}" in the People list`);
  });
});
