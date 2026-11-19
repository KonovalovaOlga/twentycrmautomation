const assert = require('node:assert/strict');
const { Key } = require('selenium-webdriver');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');

const DUPLICATE_MESSAGE =
  'This record already exists. Please check your data and try again.';

describe('TC-011 Duplicate email', function () {
  let driver;
  let email;
  let firstName;
  let secondName;

  before(async function () {
    driver = await getDriver();
    const first = qaPerson({ label: 'Dup' });
    firstName = first.fullName;
    email = first.email;
    const people = new PeoplePage(driver);
    await people.createPersonWithName(firstName, email);
  });

  after(async function () {
    const people = new PeoplePage(driver);
    await people.deletePerson(firstName);
    if (secondName) {
      await people.deletePerson(secondName);
    }
  });

  it('duplicate email shows an error and does not create a second record', async function () {
    const people = new PeoplePage(driver);
    secondName = qaPerson({ label: 'Dup Other', email }).fullName;
    await people.open();
    await people.startCreate();
    await people.fillCreateForm(secondName, email);
    await people.submitCreateAttempt();

    await driver.wait(async () => {
      const body = await driver.findElement({ css: 'body' }).getText();
      return body.includes(DUPLICATE_MESSAGE);
    }, 10000);

    const body = await driver.findElement({ css: 'body' }).getText();
    assert.equal(
      body.includes(DUPLICATE_MESSAGE),
      true,
      `Expected "${DUPLICATE_MESSAGE}"`,
    );

    await driver.actions().sendKeys(Key.ESCAPE).perform();
    await people.open();
    await people.search(secondName);
    assert.equal(
      await people.personIsVisible(secondName),
      false,
      `Did not expect second person "${secondName}" in the list`,
    );
    assert.equal(await people.visibleRowCount(), 0, 'Expected no matching person rows');
  });
});
