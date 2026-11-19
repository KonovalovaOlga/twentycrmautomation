const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { CompaniesPage } = require('../../components/companiesPage');
const { OpportunitiesPage } = require('../../components/opportunitiesPage');
const { CampaignsPage } = require('../../components/campaignsPage');
const { deleteAllQaRecords } = require('../../lib/deleteQaRecords');
const { QA_PREFIX, UNTITLED_PREFIX } = require('../../lib/testData');

describe('Cleanup QA test data', function () {
  this.timeout(600000);

  let driver;

  before(async function () {
    driver = await getDriver();
  });

  it('deletes records created by autotests', async function () {
    await deleteAllQaRecords(driver);

    const people = new PeoplePage(driver);
    await people.open();
    await people.search(QA_PREFIX.person);

    assert.equal(
      await people.visibleRowCount(),
      0,
      'Expected no QA people after cleanup',
    );

    const companies = new CompaniesPage(driver);
    await companies.open();
    await companies.search(QA_PREFIX.company);

    assert.equal(
      await companies.companyIsVisible(QA_PREFIX.company),
      false,
      'Expected no matching QA company after cleanup',
    );

    assert.equal(
      await companies.visibleRowCount(),
      0,
      'Expected no QA companies after cleanup',
    );

    const opportunities = new OpportunitiesPage(driver);
    await opportunities.open();
    await opportunities.search(QA_PREFIX.opportunity);

    assert.equal(
      await opportunities.opportunityIsVisible(QA_PREFIX.opportunity),
      false,
      'Expected no QA opportunities after cleanup',
    );

    const campaigns = new CampaignsPage(driver);
    await campaigns.open();
    await campaigns.search(QA_PREFIX.campaign);

    assert.equal(
      await campaigns.campaignIsVisible(QA_PREFIX.campaign),
      false,
      'Expected no matching QA campaign after cleanup',
    );

    assert.equal(
      await campaigns.visibleRowCount(),
      0,
      'Expected no QA campaigns after cleanup',
    );

    await campaigns.search(UNTITLED_PREFIX);
    assert.equal(
      await campaigns.campaignIsVisible(UNTITLED_PREFIX),
      false,
      'Expected no Untitled campaigns after cleanup',
    );
    assert.equal(
      await campaigns.visibleRowCount(),
      0,
      'Expected no Untitled campaign rows after cleanup',
    );
  });
});
