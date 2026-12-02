const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { OpportunitiesPage } = require('../../components/opportunitiesPage');
const { qaOpportunity } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-017';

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
    await runStep(TC, 1, 'create opportunity', async () => {
      await opportunities.createOpportunityWithName(opportunityName);
    });
    await runStep(TC, 2, 'open opportunity record', async () => {
      await opportunities.openOpportunity(opportunityName);
    });
    assert.equal(
      await opportunities.stageIs('New'),
      true,
      `${TC} step 3: expected stage New before the change`,
    );

    await runStep(TC, 4, 'change opportunity stage', async () => {
      await opportunities.changeStage('New', 'Screening');
    });
    await runStep(TC, 5, 'reopen opportunity record', async () => {
      await opportunities.openOpportunity(opportunityName);
    });
    assert.equal(
      await opportunities.stageIs('Screening'),
      true,
      `${TC} step 6: expected stage Screening on the opportunity`,
    );
  });
});