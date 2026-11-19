const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { CampaignsPage } = require('../../components/campaignsPage');
const { qaCampaign } = require('../../lib/testData');

describe('TC-021 Create campaign', function () {
  let driver;
  let campaignName;
  let campaignUrl;

  before(async function () {
    driver = await getDriver();
    campaignName = qaCampaign().name;
  });

  after(async function () {
    const campaigns = new CampaignsPage(driver);
    await campaigns.deleteByUrl(campaignUrl);
  });

  it('new campaign is shown in the Campaigns list after the title is entered', async function () {
    const campaigns = new CampaignsPage(driver);
    campaignUrl = await campaigns.openNewCampaign();
    await campaigns.nameUntitledCampaign(campaignName);
    await campaigns.open();
    await campaigns.search(campaignName);

    const visible = await campaigns.campaignIsVisible(campaignName);
    assert.equal(
      visible,
      true,
      `Expected campaign "${campaignName}" in the Campaigns list`,
    );
  });
});
