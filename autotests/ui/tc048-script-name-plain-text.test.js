const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { qaPerson } = require('../../lib/testData');
const { runStep, stepFail } = require('../../lib/stepFail');

const TC = 'TC-048';

describe('TC-048 Script-like name is plain text', function () {
  let driver;
  let personName;

  before(async function () {
    driver = await getDriver();
    personName = qaPerson({ label: 'Xss', scriptMarkup: true }).fullName;
  });

  after(async function () {
    const people = new PeoplePage(driver);
    await people.deletePerson(personName);
  });

  it('script markup in name does not run and shows as text', async function () {
    const people = new PeoplePage(driver);
    await runStep(TC, 1, 'create person with script markup', async () => {
      await people.createPersonWithName(personName);
    });

    try {
      const alert = await driver.switchTo().alert();
      const text = await alert.getText();
      await alert.dismiss();
      stepFail(TC, 2, `unexpected alert: ${text}`);
    } catch (error) {
      if (error.message?.startsWith(`${TC} step`)) {
        throw error;
      }
    }

    await runStep(TC, 3, 'search for script fragment', async () => {
      await people.search('<script>');
    });
    const visible = await people.personIsVisible(personName);
    assert.equal(visible, true, `${TC} step 4: person "${personName}" not visible as text in list`);

    await runStep(TC, 5, 'open person record', async () => {
      await people.openPerson(personName);
    });
    assert.equal(
      await people.recordTitleContains('<script>alert(1)</script>'),
      true,
      `${TC} step 5: script string not shown as plain text in the record title`,
    );
    await runStep(TC, 6, 'delete person from record', async () => {
      await people.deleteOpenPerson();
    });
  });
});