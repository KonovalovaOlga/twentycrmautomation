const assert = require('node:assert/strict');
const { getDriver } = require('../../lib/browser');
const { OpportunitiesPage } = require('../../components/opportunitiesPage');
const { qaOpportunity } = require('../../lib/testData');

describe('TC-018 Search after opportunity rename (old name)', function () {
  let driver;
  let oldName;
  let newName;

  before(async function () {
    driver = await getDriver();
    oldName = qaOpportunity({ label: 'Old' }).name;
    newName = qaOpportunity({ label: 'New' }).name;
    const opportunities = new OpportunitiesPage(driver);
    await opportunities.createOpportunityWithName(oldName);
    await opportunities.changeName(oldName, newName);
  });

  after(async function () {
    const opportunities = new OpportunitiesPage(driver);
    await opportunities.deleteOpportunity(newName);
    await opportunities.deleteOpportunity(oldName);
  });

  it('Opportunities search does not find the opportunity by the old name', async function () {
    const opportunities = new OpportunitiesPage(driver);
    await opportunities.open();
    await opportunities.search(oldName);

    const visible = await opportunities.opportunityIsVisible(oldName);
    assert.equal(
      visible,
      false,
      `Did not expect old name "${oldName}" in Opportunities`,
    );
  });
});
