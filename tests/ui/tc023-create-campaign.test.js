const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/session');
const { CampaignsPage } = require('../../components/campaignsPage');

describe('TC-023 Create campaign', function () {
  let driver;
  let campaignName;

  before(async function () {
    driver = await getDriver();
    campaignName = `QA Camp ${Date.now()}`;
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
