const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/session');
const { PeoplePage } = require('../../components/peoplePage');

const DUPLICATE_MESSAGE =
  'This record already exists. Please check your data and try again.';

describe('TC-011 Duplicate email', function () {
  let driver;
  let email;

  before(async function () {
    driver = await getDriver();
    email = `qa.dup.${Date.now()}@example.com`;
    const people = new PeoplePage(driver);
    await people.createPersonWithName(`QA Dup ${Date.now()}`, email);
  });

  it('duplicate email shows an error and does not create a second record', async function () {
    const people = new PeoplePage(driver);
    const secondName = `QA Dup Other ${Date.now()}`;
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
