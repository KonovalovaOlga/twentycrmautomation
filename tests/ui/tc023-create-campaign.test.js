const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { CampaignsPage } = require('../../components/campaignsPage');
const { qaCampaign } = require('../../lib/testData');

describe('TC-023 Create campaign', function () {
  let driver;
  let campaignName;

  before(async function () {
    driver = await getDriver();
    campaignName = qaCampaign().name;
  });

  it('new campaign appears in the Campaigns list after save', async function () {
    const campaigns = new CampaignsPage(driver);
    await campaigns.createCampaignWithName(campaignName);
    await campaigns.search(campaignName);

    const visible = await campaigns.campaignIsVisible(campaignName);
    assert.equal(
      visible,
      true,
      `Expected campaign "${campaignName}" in the Campaigns list`,
    );
  });
});
