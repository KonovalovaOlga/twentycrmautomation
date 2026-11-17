// Campaigns list. URL is /objects/messageCampaigns (not /campaigns).

const { By, until } = require('selenium-webdriver');
const { BASE_URL } = require('../config');
const { clickVisible, openPage } = require('../lib/visible');
const {
  searchAnyField,
  firstHrefContaining,
  linkTextVisible,
  pageHasText,
  visibleRowCount,
  changeRecordTitle,
} = require('../lib/listActions');
const { CommandMenu } = require('./commandMenu');

const CREATE_CAMPAIGN_BUTTON = By.css('button[aria-label="Create Campaign"]');

class CampaignsPage {
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await openPage(this.driver, '/objects/messageCampaigns', CREATE_CAMPAIGN_BUTTON);
  }

  async createCampaignWithName(name) {
    await this.open();
    await clickVisible(this.driver, CREATE_CAMPAIGN_BUTTON, 20000);
    await this.driver.wait(until.urlContains('/object/messageCampaign/'), 15000);
    await changeRecordTitle(this.driver, 'Untitled', name);
    await this.open();
  }

  async search(query) {
    await searchAnyField(this.driver, query);
  }

  async campaignIsVisible(name) {
    if (await pageHasText(this.driver, name)) {
      return true;
    }
    return linkTextVisible(this.driver, name);
  }

  // Visible table rows only (hidden DOM rows do not count).
  async visibleRowCount() {
    return visibleRowCount(this.driver);
  }

  async openCampaign(name) {
    await this.open();
    await this.search(name);
    const href = await this.driver.wait(async () => {
      return firstHrefContaining(this.driver, '/object/messageCampaign/', name);
    }, 15000);
    await this.driver.get(href);
    await this.driver.wait(until.urlContains('/object/messageCampaign/'), 15000);
  }

  async deleteCampaign(name) {
    await this.openCampaign(name);
    const menu = new CommandMenu(this.driver);
    await menu.deleteCurrentRecord('Delete Campaign');
  }
}

module.exports = { CampaignsPage };
