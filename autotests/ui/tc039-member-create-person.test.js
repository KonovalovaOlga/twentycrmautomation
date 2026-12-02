const assert = require('node:assert/strict');
const { createDriver, quitDriver } = require('../../lib/browser');
const { LoginForm } = require('../../components/loginForm');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-039';

describe('TC-039 Member creates a person', function () {
  let driver;
  let personName;

  before(async function () {
    if (!process.env.TWENTY_MEMBER_EMAIL || !process.env.TWENTY_MEMBER_PASSWORD) {
      this.skip('TWENTY_MEMBER_EMAIL / TWENTY_MEMBER_PASSWORD required');
    }
    driver = await createDriver();
    personName = qaPerson({ label: 'MemberCreate' }).fullName;
    await new LoginForm(driver).signInThroughWelcome(
      TC,
      process.env.TWENTY_MEMBER_EMAIL,
      process.env.TWENTY_MEMBER_PASSWORD,
    );
  });

  after(async function () {
    if (driver) {
      const people = new PeoplePage(driver);
      await people.deletePerson(personName);
      await quitDriver(driver);
    }
  });

  it('Member can create a person on People', async function () {
    const people = new PeoplePage(driver);
    const person = qaPerson({ label: 'MemberCreate' });
    await runStep(TC, 2, 'open People', async () => {
      await people.open();
    });
    await runStep(TC, 3, 'create person', async () => {
      await people.createPersonWithName(person.fullName, person.email);
    });
    await people.search(person.fullName);
    assert.equal(
      await people.personIsVisible(person.fullName),
      true,
      `${TC} step 3: new person not on People list`,
    );
  });
});