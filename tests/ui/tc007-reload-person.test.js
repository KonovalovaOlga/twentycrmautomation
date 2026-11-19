const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');

describe('TC-007 Name and email after reload', function () {
  let driver;
  let personName;
  let email;

  before(async function () {
    driver = await getDriver();
    const person = qaPerson({ label: 'Reload' });
    personName = person.fullName;
    email = person.email;
  });

  after(async function () {
    const people = new PeoplePage(driver);
    await people.deletePerson(personName);
  });

  it('saved name and email stay the same after page reload', async function () {
    const people = new PeoplePage(driver);
    await people.createPersonWithName(personName, email);
    await people.openPerson(personName);

    await driver.navigate().refresh();
    await driver.wait(async () => {
      const pageText = await driver.findElement({ css: 'body' }).getText();
      return pageText.includes(personName);
    }, 15000);

    const pageText = await driver.findElement({ css: 'body' }).getText();
    assert.equal(pageText.includes(personName), true, `Expected name "${personName}" after reload`);
    assert.equal(pageText.includes(email), true, `Expected email "${email}" after reload`);
  });
});
