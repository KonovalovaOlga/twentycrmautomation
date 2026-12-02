const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { CampaignsPage } = require('../../components/campaignsPage');
const { qaCampaign } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-022';

describe('TC-022 Deleted campaign is not in search', function () {
  let driver;
  let campaignName;
  let campaignUrl;

  before(async function () {
    driver = await getDriver();
    campaignName = qaCampaign({ label: 'Del' }).name;
    const campaigns = new CampaignsPage(driver);
    campaignUrl = await campaigns.openNewCampaign();
    await runStep(TC, 1, 'name campaign before delete', async () => {
      await campaigns.nameUntitledCampaign(campaignName);
    });
    await runStep(TC, 2, 'delete campaign', async () => {
      await campaigns.deleteCurrentCampaign();
    });
    campaignUrl = null;
  });

  after(async function () {
    const campaigns = new CampaignsPage(driver);
    await campaigns.deleteByUrl(campaignUrl);
  });

  it('Campaigns search does not find a deleted campaign', async function () {
    const campaigns = new CampaignsPage(driver);
    await runStep(TC, 3, 'open Campaigns', async () => {
      await campaigns.open();
    });
    await runStep(TC, 4, 'search deleted campaign', async () => {
      await campaigns.search(campaignName);
    });

    const visible = await campaigns.campaignIsVisible(campaignName);
    const rows = await campaigns.visibleRowCount();
    assert.equal(
      visible,
      false,
      `${TC} step 5: did not expect deleted campaign "${campaignName}"`,
    );
    assert.equal(rows, 0, `${TC} step 6: expected no matching campaign rows after delete`);
  });
});