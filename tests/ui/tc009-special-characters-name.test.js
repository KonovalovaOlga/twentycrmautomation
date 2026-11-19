const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');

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
    await people.createPersonWithName(personName);
    await people.search(personName);

    const visible = await people.personIsVisible(personName);
    assert.equal(
      visible,
      true,
      `Expected full name "${personName}" as text in the People list`,
    );
  });
});
