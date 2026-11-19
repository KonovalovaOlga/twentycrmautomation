const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { CampaignsPage } = require('../../components/campaignsPage');
const { qaCampaign } = require('../../lib/testData');

describe('TC-022 Deleted campaign is not in search', function () {
  let driver;
  let campaignName;
  let campaignUrl;

  before(async function () {
    driver = await getDriver();
    campaignName = qaCampaign({ label: 'Del' }).name;
    const campaigns = new CampaignsPage(driver);
    campaignUrl = await campaigns.openNewCampaign();
    await campaigns.nameUntitledCampaign(campaignName);
    await campaigns.deleteCurrentCampaign();
    campaignUrl = null;
  });

  after(async function () {
    const campaigns = new CampaignsPage(driver);
    await campaigns.deleteByUrl(campaignUrl);
  });

  it('Campaigns search does not find a deleted campaign', async function () {
    const campaigns = new CampaignsPage(driver);
    await campaigns.open();
    await campaigns.search(campaignName);

    const visible = await campaigns.campaignIsVisible(campaignName);
    const rows = await campaigns.visibleRowCount();
    assert.equal(
      visible,
      false,
      `Did not expect deleted campaign "${campaignName}"`,
    );
    assert.equal(rows, 0, 'Expected no matching campaign rows after delete');
  });
});
