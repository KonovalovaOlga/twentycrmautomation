const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/session');
const { PeoplePage } = require('../../components/peoplePage');

describe('TC-003 Search finds a person', function () {
  let driver;
  let personName;

  before(async function () {
    driver = await getDriver();
    personName = `QA SearchHit ${Date.now()}`;
    const people = new PeoplePage(driver);
    await people.createPersonWithName(personName);
  });

  it('People search returns a person that exists', async function () {
    const people = new PeoplePage(driver);
    await people.open();
    await people.search(personName);

    const visible = await people.personIsVisible(personName);
    assert.equal(visible, true, `Expected person "${personName}" in search results`);
  });
});
