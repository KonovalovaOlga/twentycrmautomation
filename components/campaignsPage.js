// Campaigns list. URL is /objects/messageCampaigns (not /campaigns).

const { By, Key, until } = require('selenium-webdriver');
const { clickVisible, openPage } = require('../lib/visible');
const {
  searchAnyField,
  linkTextVisible,
  pageHasText,
  visibleRowCount,
  changeRecordTitle,
  recordTitleContains,
} = require('../lib/listActions');
const { CommandMenu } = require('./commandMenu');
const { trackCreated, parseObjectId } = require('../lib/createdRecords');
const { messageCampaignsApi } = require('../lib/twentyApi');

const CREATE_CAMPAIGN_BUTTON = By.css('button[aria-label="Create Campaign"]');

class CampaignsPage {
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await openPage(this.driver, '/objects/messageCampaigns', CREATE_CAMPAIGN_BUTTON);
  }

  async openNewCampaign() {
    await this.open();
    await clickVisible(this.driver, CREATE_CAMPAIGN_BUTTON, 20000);
    await this.driver.wait(until.urlContains('/object/messageCampaign/'), 15000);
    const url = await this.driver.getCurrentUrl();
    const recordId = parseObjectId(url, 'messageCampaign');
    trackCreated('messageCampaigns', recordId);
    return url;
  }

  async nameUntitledCampaign(name) {
    await changeRecordTitle(this.driver, 'Untitled', name);
  }

  async recordTitleContains(name) {
    return recordTitleContains(this.driver, name);
  }

  async deleteCurrentCampaign() {
    const menu = new CommandMenu(this.driver);
    await menu.deleteCurrentRecord('Delete Campaign');
  }

  async deleteByUrl(url) {
    if (!url) {
      return;
    }
    const recordId = parseObjectId(url, 'messageCampaign');
    if (recordId) {
      const removed = await messageCampaignsApi.remove(recordId);
      if (removed.status >= 200 && removed.status < 300) {
        return;
      }
    }
    await this.driver.get(url);
    await this.driver.wait(until.urlContains('/object/messageCampaign/'), 15000);
    try {
      await this.deleteCurrentCampaign();
    } catch {
      await this.driver.actions().sendKeys(Key.ESCAPE).perform();
    }
  }

  async search(query) {
    await searchAnyField(this.driver, query, '/object/messageCampaign/');
  }

  async campaignIsVisible(name) {
    if (await pageHasText(this.driver, name)) {
      return true;
    }
    return linkTextVisible(this.driver, name, '/object/messageCampaign/');
  }

  // Visible table rows only (hidden DOM rows do not count).
  async visibleRowCount() {
    return visibleRowCount(this.driver);
  }
}

module.exports = { CampaignsPage };
