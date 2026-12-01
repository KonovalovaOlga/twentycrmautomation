const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-007';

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
    await runStep(TC, 1, 'create person with email', async () => {
      await people.createPersonWithName(personName, email);
    });
    await runStep(TC, 2, 'open person record', async () => {
      await people.openPerson(personName);
    });

    await driver.navigate().refresh();
    await driver.wait(async () => {
      const pageText = await driver.findElement({ css: 'body' }).getText();
      return pageText.includes(personName);
    }, 15000);

    const pageText = await driver.findElement({ css: 'body' }).getText();
    assert.equal(pageText.includes(personName), true, `${TC} step 3: name "${personName}" missing after reload`);
    assert.equal(pageText.includes(email), true, `${TC} step 4: email "${email}" missing after reload`);
  });
});