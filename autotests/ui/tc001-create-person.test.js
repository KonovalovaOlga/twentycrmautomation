const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-001';

describe('TC-001 Create person', function () {
  let driver;
  let personName;

  before(async function () {
    driver = await getDriver();
    personName = qaPerson().fullName;
  });

  after(async function () {
    const people = new PeoplePage(driver);
    await people.deletePerson(personName);
  });

  it('new person is shown in the People list after save', async function () {
    const people = new PeoplePage(driver);
    await runStep(TC, 1, 'create person', async () => {
      await people.createPersonWithName(personName);
    });
    await runStep(TC, 2, 'search People list', async () => {
      await people.search(personName);
    });

    const visible = await people.personIsVisible(personName);
    assert.equal(visible, true, `${TC} step 3: person "${personName}" not in People list`);
  });
});