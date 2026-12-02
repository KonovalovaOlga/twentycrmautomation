const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { CompaniesPage } = require('../../components/companiesPage');
const { qaMissingName } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-015';

describe('TC-015 Company search not found', function () {
  let driver;
  const missingName = qaMissingName('company');

  before(async function () {
    driver = await getDriver();
  });

  it('Companies search returns no rows for a name that does not exist', async function () {
    const companies = new CompaniesPage(driver);
    await runStep(TC, 1, 'open Companies', async () => {
      await companies.open();
    });
    await runStep(TC, 2, 'search for missing name', async () => {
      await companies.search(missingName);
    });

    const visible = await companies.companyIsVisible(missingName);
    const rows = await companies.visibleRowCount();
    assert.equal(visible, false, `${TC} step 3: did not expect "${missingName}" in the list`);
    assert.equal(rows, 0, `${TC} step 4: expected no matching company rows`);
  });
});