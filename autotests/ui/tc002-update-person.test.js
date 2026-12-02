const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-002';

describe('TC-002 Update person field', function () {
  let driver;
  let oldName;
  let newName;

  before(async function () {
    driver = await getDriver();
    oldName = qaPerson({ label: 'Old' }).fullName;
    newName = qaPerson({ label: 'New' }).fullName;
  });

  after(async function () {
    const people = new PeoplePage(driver);
    await people.deletePerson(newName);
    await people.deletePerson(oldName);
  });

  it('updated name is kept after save', async function () {
    const people = new PeoplePage(driver);
    await runStep(TC, 1, 'create person', async () => {
      await people.createPersonWithName(oldName);
    });
    await runStep(TC, 2, 'rename person', async () => {
      await people.changeName(oldName, newName);
    });
    await runStep(TC, 3, 'open person record', async () => {
      await people.openPerson(newName);
    });

    const pageText = await driver.findElement({ css: 'body' }).getText();
    assert.equal(pageText.includes(newName), true, `${TC} step 4: new name "${newName}" not on record`);
  });
});