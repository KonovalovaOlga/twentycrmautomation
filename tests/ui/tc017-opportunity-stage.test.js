const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { OpportunitiesPage } = require('../../components/opportunitiesPage');
const { qaOpportunity } = require('../../lib/testData');

describe('TC-017 Opportunity stage change', function () {
  let driver;
  let opportunityName;

  before(async function () {
    driver = await getDriver();
    opportunityName = qaOpportunity({ label: 'Stage' }).name;
  });

  after(async function () {
    const opportunities = new OpportunitiesPage(driver);
    await opportunities.deleteOpportunity(opportunityName);
  });

  it('changed stage is shown on the opportunity record', async function () {
    const opportunities = new OpportunitiesPage(driver);
    await opportunities.createOpportunityWithName(opportunityName);
    await opportunities.openOpportunity(opportunityName);
    assert.equal(
      await opportunities.stageIs('New'),
      true,
      'Expected stage New before the change',
    );

    await opportunities.changeStage('New', 'Screening');
    await opportunities.openOpportunity(opportunityName);
    assert.equal(
      await opportunities.stageIs('Screening'),
      true,
      'Expected stage Screening on the opportunity',
    );
  });
});
