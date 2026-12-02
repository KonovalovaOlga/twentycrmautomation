const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-005';

describe('TC-005 Search after rename (new name)', function () {
  let driver;
  let oldName;
  let newName;

  before(async function () {
    driver = await getDriver();
    oldName = qaPerson({ label: 'SearchOld' }).fullName;
    newName = qaPerson({ label: 'SearchNew' }).fullName;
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

  it('People search finds the person by the new name', async function () {
    const people = new PeoplePage(driver);
    await runStep(TC, 3, 'open People', async () => {
      await people.open();
    });
    await runStep(TC, 4, 'search by new name', async () => {
      await people.search(newName);
    });

    const visible = await people.personIsVisible(newName);
    assert.equal(visible, true, `${TC} step 5: person "${newName}" not in search results`);
  });
});