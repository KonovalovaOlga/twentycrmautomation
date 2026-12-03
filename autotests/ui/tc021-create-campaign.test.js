const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { CampaignsPage } = require('../../components/campaignsPage');
const { qaCampaign } = require('../../lib/testData');
const { runStep } = require('../../lib/stepFail');

const TC = 'TC-021';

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
    assert.equal(
      await campaigns.recordTitleContains('Untitled'),
      true,
      `${TC} step 1: new campaign did not open as Untitled`,
    );
    await runStep(TC, 2, 'name new campaign', async () => {
      await campaigns.nameUntitledCampaign(campaignName);
    });
    assert.equal(
      await campaigns.recordTitleContains(campaignName),
      true,
      `${TC} step 2: campaign title "${campaignName}" not shown`,
    );
    await runStep(TC, 2, 'open Campaigns list', async () => {
      await campaigns.open();
    });
    await runStep(TC, 3, 'search Campaigns list', async () => {
      await campaigns.search(campaignName);
    });

    const visible = await campaigns.campaignIsVisible(campaignName);
    assert.equal(
      visible,
      true,
      `${TC} step 4: campaign "${campaignName}" not in Campaigns list`,
    );
  });
});