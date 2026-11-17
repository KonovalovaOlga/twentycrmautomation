const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/session');
const { CampaignsPage } = require('../../components/campaignsPage');

describe('TC-024 Deleted campaign is not in search', function () {
  let driver;
  let campaignName;

  before(async function () {
    driver = await getDriver();
    campaignName = `QA Camp Del ${Date.now()}`;
    const campaigns = new CampaignsPage(driver);
    await campaigns.createCampaignWithName(campaignName);
    await campaigns.deleteCampaign(campaignName);
  });

  it('Campaigns search does not find a deleted campaign', async function () {
    const campaigns = new CampaignsPage(driver);
    await campaigns.open();
    await campaigns.search(campaignName);

    const visible = await campaigns.campaignIsVisible(campaignName);
    assert.equal(
      visible,
      false,
      `Did not expect deleted campaign "${campaignName}"`,
    );
  });
});
