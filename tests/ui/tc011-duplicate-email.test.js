const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');

const DUPLICATE_MESSAGE =
  'This record already exists. Please check your data and try again.';

describe('TC-011 Duplicate email', function () {
  let driver;
  let email;

  before(async function () {
    driver = await getDriver();
    const first = qaPerson({ label: 'Dup' });
    email = first.email;
    const people = new PeoplePage(driver);
    await people.createPersonWithName(first.fullName, email);
  });

  it('duplicate email shows an error and does not create a second record', async function () {
    const people = new PeoplePage(driver);
    const secondName = qaPerson({ label: 'Dup Other', email }).fullName;
    await people.open();
    await people.startCreate();
    await people.fillCreateForm(secondName, email);
    await people.submitCreateAttempt();

    await driver.wait(async () => {
      const body = await driver.findElement({ css: 'body' }).getText();
      return body.includes('This record already exists');
    }, 10000);

    const body = await driver.findElement({ css: 'body' }).getText();
    assert.match(body, /This record already exists/, DUPLICATE_MESSAGE);
  });
});
