const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-006';

describe('TC-006 Search after rename (old name)', function () {
  let driver;
  let oldName;
  let newName;

  before(async function () {
    driver = await getDriver();
    oldName = qaPerson({ label: 'From' }).fullName;
    newName = qaPerson({ label: 'To' }).fullName;
    const people = new PeoplePage(driver);
    await runStep(TC, 1, 'create person', async () => {
      await people.createPersonWithName(oldName);
    });
    await runStep(TC, 2, 'rename person', async () => {
      await people.changeName(oldName, newName);
    });
  });

  after(async function () {
    const people = new PeoplePage(driver);
    await people.deletePerson(newName);
    await people.deletePerson(oldName);
  });

  it('People search does not find the person by the old name', async function () {
    const people = new PeoplePage(driver);
    await runStep(TC, 3, 'open People', async () => {
      await people.open();
    });
    await runStep(TC, 4, 'search by old name', async () => {
      await people.search(oldName);
    });

    const visible = await people.personIsVisible(oldName);
    const rows = await people.visibleRowCount();
    assert.equal(visible, false, `${TC} step 5: did not expect old name "${oldName}" in the list`);
    assert.equal(rows, 0, `${TC} step 6: expected no matching person rows for the old name`);
  });
});