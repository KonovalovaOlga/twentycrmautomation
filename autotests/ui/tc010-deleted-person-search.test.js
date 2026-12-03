const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-010';

describe('TC-010 Deleted person is not in search', function () {
  let driver;
  let personName;

  before(async function () {
    driver = await getDriver();
    personName = qaPerson({ label: 'Del' }).fullName;
    const people = new PeoplePage(driver);
    await runStep(TC, 1, 'create person', async () => {
      await people.createPersonWithName(personName);
    });
    await runStep(TC, 2, 'delete person from record', async () => {
      await people.openPerson(personName);
      await people.deleteOpenPerson();
    });
  });

  after(async function () {
    const people = new PeoplePage(driver);
    await people.deletePerson(personName);
  });

  it('People search does not find a deleted person', async function () {
    const people = new PeoplePage(driver);
    await runStep(TC, 3, 'open People', async () => {
      await people.open();
    });
    await runStep(TC, 4, 'search deleted person', async () => {
      await people.search(personName);
    });

    const visible = await people.personIsVisible(personName);
    const rows = await people.visibleRowCount();
    assert.equal(visible, false, `${TC} step 5: did not expect deleted person "${personName}"`);
    assert.equal(rows, 0, `${TC} step 6: expected no matching person rows after delete`);
  });
});