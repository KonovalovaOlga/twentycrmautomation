const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-009';

describe('TC-009 Special characters in name', function () {
  let driver;
  let personName;

  before(async function () {
    driver = await getDriver();
    personName = qaPerson({ specialChars: true }).fullName;
  });

  after(async function () {
    const people = new PeoplePage(driver);
    await people.deletePerson(personName);
  });

  it('name with quotes and angle brackets is shown as plain text', async function () {
    const people = new PeoplePage(driver);
    await runStep(TC, 1, 'create person with special characters', async () => {
      await people.createPersonWithName(personName);
    });
    await runStep(TC, 2, 'search People list', async () => {
      await people.search(personName);
    });

    const visible = await people.personIsVisible(personName);
    assert.equal(
      visible,
      true,
      `${TC} step 3: full name "${personName}" not shown as text in People list`,
    );
  });
});