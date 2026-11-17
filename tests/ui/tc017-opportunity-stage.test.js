const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/session');
const { OpportunitiesPage } = require('../../components/opportunitiesPage');

describe('TC-017 Opportunity stage change', function () {
  let driver;
  let opportunityName;

  before(async function () {
    driver = await getDriver();
    opportunityName = `QA Opp Stage ${Date.now()}`;
  });

  it('changed stage is shown on the opportunity record', async function () {
    const opportunities = new OpportunitiesPage(driver);
    await opportunities.createOpportunityWithName(opportunityName);
    await opportunities.openOpportunity(opportunityName);
    await opportunities.changeStage('New', 'Screening');

    await opportunities.openOpportunity(opportunityName);
    assert.equal(
      await opportunities.stageIs('Screening'),
      true,
      'Expected stage Screening on the opportunity',
    );
  });
});
