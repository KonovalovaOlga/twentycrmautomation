const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaMissingName } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-004';

describe('TC-004 Search finds no person', function () {
  let driver;
  const missingName = qaMissingName('person');

  before(async function () {
    driver = await getDriver();
  });

  it('People search returns no rows for a name that does not exist', async function () {
    const people = new PeoplePage(driver);
    await runStep(TC, 1, 'open People', async () => {
      await people.open();
    });
    await runStep(TC, 2, 'search for missing name', async () => {
      await people.search(missingName);
    });

    const visible = await people.personIsVisible(missingName);
    const rows = await people.visibleRowCount();
    assert.equal(visible, false, `${TC} step 3: did not expect "${missingName}" in the list`);
    assert.equal(rows, 0, `${TC} step 4: expected no matching person rows`);
  });
});