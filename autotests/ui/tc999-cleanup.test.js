const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { PeoplePage } = require('../../components/peoplePage');
const { CompaniesPage } = require('../../components/companiesPage');
const { OpportunitiesPage } = require('../../components/opportunitiesPage');
const { CampaignsPage } = require('../../components/campaignsPage');
const { deleteAllQaRecords } = require('../../lib/deleteQaRecords');
const { QA_PREFIX, UNTITLED_PREFIX } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'tc999';

describe('Cleanup QA test data', function () {
  this.timeout(600000);

  let driver;

  before(async function () {
    driver = await getDriver();
  });

  it('deletes records created by autotests', async function () {
    await runStep(TC, 1, 'delete all QA records', async () => {
      await deleteAllQaRecords(driver);
    });

    const people = new PeoplePage(driver);
    await runStep(TC, 2, 'open People and search QA prefix', async () => {
      await people.open();
      await people.search(QA_PREFIX.person);
    });

    assert.equal(
      await people.visibleRowCount(),
      0,
      `${TC} step 3: expected no QA people after cleanup`,
    );

    const companies = new CompaniesPage(driver);
    await runStep(TC, 4, 'open Companies and search QA prefix', async () => {
      await companies.open();
      await companies.search(QA_PREFIX.company);
    });

    assert.equal(
      await companies.companyIsVisible(QA_PREFIX.company),
      false,
      `${TC} step 5: expected no matching QA company after cleanup`,
    );

    assert.equal(
      await companies.visibleRowCount(),
      0,
      `${TC} step 6: expected no QA companies after cleanup`,
    );

    const opportunities = new OpportunitiesPage(driver);
    await runStep(TC, 7, 'open Opportunities and search QA prefix', async () => {
      await opportunities.open();
      await opportunities.search(QA_PREFIX.opportunity);
    });

    assert.equal(
      await opportunities.opportunityIsVisible(QA_PREFIX.opportunity),
      false,
      `${TC} step 8: expected no QA opportunities after cleanup`,
    );

    const campaigns = new CampaignsPage(driver);
    await runStep(TC, 9, 'open Campaigns and search QA prefix', async () => {
      await campaigns.open();
      await campaigns.search(QA_PREFIX.campaign);
    });

    assert.equal(
      await campaigns.campaignIsVisible(QA_PREFIX.campaign),
      false,
      `${TC} step 10: expected no matching QA campaign after cleanup`,
    );

    assert.equal(
      await campaigns.visibleRowCount(),
      0,
      `${TC} step 11: expected no QA campaigns after cleanup`,
    );

    await runStep(TC, 12, 'search Untitled campaign prefix', async () => {
      await campaigns.search(UNTITLED_PREFIX);
    });
    assert.equal(
      await campaigns.campaignIsVisible(UNTITLED_PREFIX),
      false,
      `${TC} step 13: expected no Untitled campaigns after cleanup`,
    );
    assert.equal(
      await campaigns.visibleRowCount(),
      0,
      `${TC} step 14: expected no Untitled campaign rows after cleanup`,
    );
  });
});