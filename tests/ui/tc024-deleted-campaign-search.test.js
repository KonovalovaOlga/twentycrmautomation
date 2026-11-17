const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { CampaignsPage } = require('../../components/campaignsPage');
const { qaCampaign } = require('../../lib/testData');

describe('TC-024 Deleted campaign is not in search', function () {
  let driver;
  let campaignName;

  before(async function () {
    driver = await getDriver();
    campaignName = qaCampaign({ label: 'Del' }).name;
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
