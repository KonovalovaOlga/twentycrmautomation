const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaMissingName } = require('../../lib/testData');

describe('TC-004 Search finds no person', function () {
  let driver;
  const missingName = qaMissingName('person');

  before(async function () {
    driver = await getDriver();
  });

  it('People search returns no rows for a name that does not exist', async function () {
    const people = new PeoplePage(driver);
    await people.open();
    await people.search(missingName);

    const visible = await people.personIsVisible(missingName);
    const rows = await people.visibleRowCount();
    assert.equal(visible, false, `Did not expect "${missingName}" in the list`);
    assert.equal(rows, 0, 'Expected no matching person rows');
  });
});
